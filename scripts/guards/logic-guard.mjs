#!/usr/bin/env node
// logic-guard — API / 渲染安全網：把「樣式」剝掉後，舊檔與新檔必須完全相同。
// 用法：node scripts/guards/logic-guard.mjs [--verbose] <file...>
//
// 剝除（視為純樣式，不比較）：
//   · className / class / *ClassName / style 屬性
//   · .css / .module.css 匯入；指向 ui（'ui'、'../ui'、components/common/ui）的匯入
//   · 純樣式資料宣告：名稱像 *class*/*style*/*variant*/*tone*/*color*/*size*… 且內容只含字串/物件/陣列/樣板的 const
//   · cn()/clsx()/classNames() 呼叫的引數
//   · 被換成 primitive 的 JSX 元素名稱（以 ordinal 配對，新名稱必須是從 ui 匯入的）
//   · primitive 新增的「純樣式 prop」（variant/size/tone/padding/hover/block/shine/soft/active/invalid…，見 STYLE_PROPS）
// 其餘任何差異（hooks、handler、API 呼叫、props、文字、屬性、字串常數、import…）一律列出，結束碼 1。
//
// 額外檢查：舊檔 <button> 沒寫 type 且位於 <form> 內 → 換成 Button 時必須明寫 type="submit"
//           （Button 預設 type="button"，否則表單送出行為會改變）。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse, readOld, readNew, walk, jsxName, generate, expandArgs } from './lib.mjs';

const argv = process.argv.slice(2);
const verbose = argv.includes('--verbose');
const files = expandArgs(argv.filter((a) => !a.startsWith('--')));
if (!files.length) { console.error('usage: logic-guard.mjs [--verbose] <file...>'); process.exit(2); }

const CLASS_ATTR = /^(className|class|style|[a-zA-Z]+ClassName|[a-zA-Z]+Class)$/;
const STYLE_PROPS = new Set([
  'variant', 'size', 'tone', 'padding', 'hover', 'interactive', 'block', 'iconOnly', 'shine', 'soft', 'active',
  'invalid', 'zebra', 'compact', 'center', 'width', 'align', 'accent', 'rounded', 'eyebrow_style',
]);
const STYLE_NAME = /(class|classes|cls|style|styles|variant|variants|tone|tones|accent|color|colors|palette|size|sizes|gradient|shadow|radius|pad|maxw|width_map)/i;
const CLASS_FNS = new Set(['cn', 'clsx', 'classNames', 'classnames', 'twMerge', 'cx']);
const UI_SRC = /(^|\/)ui(\/[A-Za-z]+)?$|common\/ui(\/|$)|^ui\//;
const CSS_SRC = /\.(css|scss|less)$/;

const isUiSource = (s) => UI_SRC.test(s);

/** 內容是否「純樣式資料」：只含 字串 / 數字 / 物件 / 陣列 / 無運算式的樣板 / 識別字（引用別的樣式常數） */
function pureStyleData(n) {
  let ok = true;
  walk(n, (x) => {
    if (!ok) return false;
    if (['CallExpression', 'NewExpression', 'ArrowFunctionExpression', 'FunctionExpression', 'JSXElement', 'AwaitExpression', 'AssignmentExpression', 'UpdateExpression'].includes(x.type)) ok = false;
    if (x.type === 'TemplateLiteral' && x.expressions.length > 0 && x.expressions.some((e) => e.type !== 'Identifier' && e.type !== 'MemberExpression' && e.type !== 'ConditionalExpression' && e.type !== 'LogicalExpression')) ok = false;
    return ok;
  });
  return ok;
}

function uiLocalNames(ast) {
  const names = new Set();
  for (const s of ast.program.body) {
    if (s.type === 'ImportDeclaration' && isUiSource(s.source.value)) s.specifiers.forEach((sp) => names.add(sp.local.name));
  }
  return names;
}

/** 重新走訪（含 form 祖先資訊） */
function elementsWithAncestors(ast) {
  const els = [];
  const rec = (n, anc) => {
    if (!n || typeof n.type !== 'string') return;
    let next = anc;
    if (n.type === 'JSXElement') {
      const name = jsxName(n.openingElement.name);
      els.push({ node: n, name, inForm: anc.includes('form') });
      next = [...anc, name];
    }
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k === 'extra' || k.endsWith('Comments')) continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach((c) => rec(c, next));
      else if (v && typeof v.type === 'string') rec(v, next);
    }
  };
  rec(ast.program, []);
  return els;
}

const hasAttr = (el, name) => el.openingElement.attributes.some((a) => a.type === 'JSXAttribute' && a.name.name === name);

function normalize(ast, { swapNames }) {
  const body = ast.program.body.filter((s) => {
    if (s.type === 'ImportDeclaration') return !(CSS_SRC.test(s.source.value) || isUiSource(s.source.value));
    return true;
  });
  ast.program.body = body;

  // 同時移除其餘 import 中「純樣式用」的 specifier 無法判斷，因此原樣保留比較。
  const strip = (node) => {
    if (!node || typeof node.type !== 'string') return;
    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'start' || k === 'end' || k === 'extra' || k.endsWith('Comments') || k === 'range') { delete node[k]; continue; }
      const v = node[k];
      if (Array.isArray(v)) {
        for (let i = v.length - 1; i >= 0; i--) {
          const c = v[i];
          if (c && typeof c.type === 'string') {
            if (shouldDrop(c, node)) { v.splice(i, 1); continue; }
            strip(c);
          }
        }
      } else if (v && typeof v.type === 'string') strip(v);
    }
    // 呼叫 cn/clsx 的引數整個清空
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && CLASS_FNS.has(node.callee.name)) node.arguments = [];
    // 物件屬性 className: / style:（非 JSX）
    if (node.type === 'ObjectExpression') node.properties = node.properties.filter((p) => !(p.type === 'ObjectProperty' && !p.computed && CLASS_ATTR.test(p.key.name || p.key.value || '')));
    if (node.type === 'JSXText') node.value = node.value.replace(/\s+/g, ' ');
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') {
      node.children = node.children.filter((c) => !(c.type === 'JSXText' && c.value.trim() === '') && !(c.type === 'JSXExpressionContainer' && c.expression.type === 'JSXEmptyExpression'));
      node.children.forEach((c) => { if (c.type === 'JSXText') c.value = c.value.trim().replace(/\s+/g, ' '); });
    }
    if (node.type === 'JSXOpeningElement') {
      node.attributes = node.attributes.filter((a) => !(a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' && CLASS_ATTR.test(a.name.name)));
      if (!node.attributes.some((a) => a.type === 'JSXSpreadAttribute')) {
        node.attributes.sort((a, b) => String(a.name?.name).localeCompare(String(b.name?.name)));
      }
    }
  };
  const shouldDrop = (c, parent) => {
    if (c.type === 'VariableDeclaration') {
      const decls = c.declarations;
      if (decls.length && decls.every((d) => d.id.type === 'Identifier' && STYLE_NAME.test(d.id.name) && d.init && pureStyleData(d.init))) return true;
    }
    if (c.type === 'ExportNamedDeclaration' && c.declaration && shouldDrop(c.declaration, c)) return true;
    return false;
  };
  strip(ast.program);
  return ast;
}

function render(ast) {
  // JSX 會被 generator 印成單行；在標籤邊界與 { } 屬性處斷行，讓 git diff 能精準定位。
  const code = generate(ast, { comments: false, compact: false, jsescOption: { minimal: true } }).code;
  return code.replace(/></g, '>\n<').replace(/ (\w[\w-]*=\{)/g, '\n  $1') + '\n';
}

let failures = 0;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'logic-guard-'));

for (const rel of files) {
  const oldCode = readOld(rel);
  const newCode = readNew(rel);
  if (oldCode == null) { console.log(`- ${rel}: (新檔案，無舊版可比對)`); continue; }
  if (newCode == null) { console.log(`- ${rel}: (檔案已不存在)`); continue; }
  let oAst, nAst;
  try { oAst = parse(oldCode, rel); nAst = parse(newCode, rel); }
  catch (e) { console.log(`✗ ${rel}: 解析失敗 ${e.message}`); failures++; continue; }

  const problems = [];
  const info = [];
  const nUi = uiLocalNames(nAst);
  const oUi = uiLocalNames(oAst);
  const oEls = elementsWithAncestors(oAst);
  const nEls = elementsWithAncestors(nAst);

  // 1) 以 ordinal 配對 JSX 元素，處理 primitive 換裝
  if (oEls.length === nEls.length) {
    oEls.forEach((oe, i) => {
      const ne = nEls[i];
      if (oe.name === ne.name) return;
      const newIsUi = nUi.has(ne.name.split('.')[0]);
      const oldIsUi = oUi.has(oe.name.split('.')[0]);
      if (!newIsUi && !oldIsUi) return; // 非 primitive 的改名 → 留給 diff 顯示
      if (oe.name === 'button' && !hasAttr(oe.node, 'type') && oe.inForm && !hasAttr(ne.node, 'type')) {
        problems.push(`<button> (舊 L${oe.node.loc.start.line}) 在 <form> 內且沒有 type（預設 submit），換成 <${ne.name}> 後必須明寫 type="submit"`);
      }
      info.push(`swap <${oe.name}> → <${ne.name}> (L${ne.node.loc.start.line})`);
      for (const el of [oe.node, ne.node]) {
        el.openingElement.name = { type: 'JSXIdentifier', name: '__UI__' };
        if (el.closingElement) el.closingElement.name = { type: 'JSXIdentifier', name: '__UI__' };
      }
      // primitive 新增的純樣式 props（舊元素沒有的）
      const oldNames = new Set(oe.node.openingElement.attributes.map((a) => a.name?.name));
      ne.node.openingElement.attributes = ne.node.openingElement.attributes.filter((a) => {
        const nm = a.type === 'JSXAttribute' ? a.name.name : null;
        if (nm && STYLE_PROPS.has(nm) && !oldNames.has(nm)) { info.push(`  style prop ${nm} (L${a.loc.start.line})`); return false; }
        return true;
      });
    });
  } else {
    problems.push(`JSX 元素數量不同（舊 ${oEls.length} / 新 ${nEls.length}）：結構已改變，請確認只是樣式性包裝`);
    // 盡力：新檔中從 ui 匯入的元素名稱一律遮蔽
    for (const ne of nEls) if (nUi.has(ne.name.split('.')[0])) {
      ne.node.openingElement.name = { type: 'JSXIdentifier', name: '__UI__' };
      if (ne.node.closingElement) ne.node.closingElement.name = { type: 'JSXIdentifier', name: '__UI__' };
    }
  }

  normalize(oAst, {});
  normalize(nAst, {});
  const a = render(oAst), b = render(nAst);
  if (a !== b) {
    const fa = path.join(tmp, 'old.js'), fb = path.join(tmp, 'new.js');
    fs.writeFileSync(fa, a); fs.writeFileSync(fb, b);
    let diff = '';
    try { execFileSync('git', ['diff', '--no-index', '--no-color', '--unified=2', fa, fb], { encoding: 'utf8' }); }
    catch (e) { diff = (e.stdout || '').split('\n').slice(4).join('\n'); }
    problems.push('剝除樣式後仍有差異（- 舊 / + 新）：\n' + diff.split('\n').map((l) => '    ' + l).join('\n'));
  }
  if (problems.length) { failures++; console.log(`✗ ${rel}`); problems.forEach((p) => console.log('  ' + p)); }
  else console.log(`✓ ${rel}${verbose && info.length ? '\n' + info.map((s) => '    ' + s).join('\n') : ''}`);
  if (problems.length && verbose) info.forEach((s) => console.log('    ' + s));
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures ? `\nlogic-guard: ${failures} 個檔案有非樣式差異` : '\nlogic-guard: OK');
process.exit(failures ? 1 : 0);
