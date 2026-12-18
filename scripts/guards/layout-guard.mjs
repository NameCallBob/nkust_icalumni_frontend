#!/usr/bin/env node
// layout-guard — 比對 pre-css-reset 與工作檔的「版面類別」是否遺失。
// 用法：node scripts/guards/layout-guard.mjs <file...>   （或 npm run guard:layout -- <file...>）
// 規則：以 JSX 元素的出現順序（ordinal）配對，列出「舊檔有、新檔沒有」的版面 token
//       （display / flex / grid / gap / justify / items / self / place / order / position / inset / z /
//         w h min max size / m p space / overflow / aspect / object / basis grow shrink / col row / container / hidden…，
//         含任何斷點或狀態前綴版本）。結束碼 1 = 有遺失。
// 選項：--allow=token1,token2  將指定 token 視為已知可丟（例如該版面已由 primitive 內建）。
import { parse, readOld, readNew, walk, jsxName, expandArgs } from './lib.mjs';

const args = process.argv.slice(2);
const allow = new Set((args.find((a) => a.startsWith('--allow=')) || '').replace('--allow=', '').split(',').filter(Boolean));
const files = expandArgs(args.filter((a) => !a.startsWith('--')));
if (!files.length) {
  console.error('usage: layout-guard.mjs [--allow=a,b] <file...>');
  process.exit(2);
}

const LAYOUT = [
  /^(block|inline|inline-block|inline-flex|inline-grid|flex|grid|hidden|contents|table|table-[a-z-]+|flow-root|list-item)$/,
  /^(flex|grid)-[\w./[\]%-]+$/,
  /^(gap|justify|items|content|self|place)-[\w./[\]%-]+$/,
  /^order-[\w[\]-]+$/,
  /^(static|fixed|absolute|relative|sticky)$/,
  /^-?(inset|top|left|right|bottom|start|end)(-[xy])?-[\w./[\]%-]+$/,
  /^-?z-[\w[\]-]+$/,
  /^(w|h|min-w|min-h|max-w|max-h|size)-[\w./[\]%()+*-]+$/,
  /^-?(m|p)[trblxyse]?-[\w./[\]%()+*-]+$/,
  /^-?space-[xy]-[\w./[\]-]+$/,
  /^overflow(-[xy])?-[a-z-]+$/,
  /^(aspect|object|basis|col|row)-[\w./[\]%-]+$/,
  /^(grow|shrink)(-[\w[\]-]+)?$/,
  /^(container|truncate|visible|invisible|sr-only)$/,
  /^(float|clear)-[a-z]+$/,
  /^(columns|line-clamp)-[\w[\]-]+$/,
];

/** 去掉變體前綴（sm: hover: [&_*]: 等，方括號內的冒號不算）與開頭 ! */
function baseOf(tok) {
  let depth = 0;
  let last = -1;
  for (let i = 0; i < tok.length; i++) {
    const c = tok[i];
    if (c === '[') depth++;
    else if (c === ']') depth--;
    else if (c === ':' && depth === 0) last = i;
  }
  return tok.slice(last + 1).replace(/^!/, '');
}
const isLayout = (tok) => {
  if (tok.startsWith('[')) return false; // 任意屬性變體如 [&_*]:x 的整體不當作版面
  const b = baseOf(tok);
  return LAYOUT.some((re) => re.test(b));
};

function stringsIn(node, out) {
  walk(node, (n) => {
    if (n.type === 'StringLiteral') out.push(n.value);
    else if (n.type === 'TemplateElement') out.push(n.value.cooked ?? n.value.raw);
    else if (n.type === 'JSXText') out.push(n.value);
  });
}
const tokensOf = (strs) => strs.flatMap((s) => s.split(/\s+/)).filter(Boolean);
const CLASS_ATTR = /^(className|class|[a-z]+ClassName|[a-z]+Class)$/;

function collect(code, rel) {
  const ast = parse(code, rel);
  const elements = [];
  const outside = new Map(); // 非 className 位置的字串（常見：const MAP = {a:'flex gap-2'}）
  walk(ast, (n, parent) => {
    if (n.type === 'JSXElement') {
      const toks = new Set();
      for (const a of n.openingElement.attributes) {
        if (a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' && CLASS_ATTR.test(a.name.name) && a.value) {
          const strs = [];
          stringsIn(a.value, strs);
          tokensOf(strs).forEach((t) => toks.add(t));
        }
      }
      // <Button block> 內建 w-full
      if (n.openingElement.attributes.some((a) => a.type === 'JSXAttribute' && a.name.name === 'block')) toks.add('w-full');
      elements.push({ name: jsxName(n.openingElement.name), line: n.loc?.start.line, layout: new Set([...toks].filter(isLayout)) });
    }
    return true;
  });
  // 屬性值以外的 class 字串：走訪時略過 JSX className 屬性
  const skip = new WeakSet();
  walk(ast, (n) => {
    if (n.type === 'JSXAttribute' && n.name.type === 'JSXIdentifier' && CLASS_ATTR.test(n.name.name)) skip.add(n.value || n);
  });
  const visit = (node, inSkip) => {
    if (!node || typeof node.type !== 'string') return;
    const s = inSkip || skip.has(node);
    if (!s && (node.type === 'StringLiteral' || node.type === 'TemplateElement')) {
      const v = node.type === 'StringLiteral' ? node.value : node.value.cooked ?? node.value.raw;
      for (const t of tokensOf([v])) if (isLayout(t) && /[a-z]/.test(t) && !/^https?:|\//.test(t)) outside.set(t, (outside.get(t) || 0) + 1);
    }
    for (const k of Object.keys(node)) {
      if (k === 'loc' || k === 'extra' || k.endsWith('Comments')) continue;
      const v = node[k];
      if (Array.isArray(v)) v.forEach((c) => visit(c, s));
      else if (v && typeof v.type === 'string') visit(v, s);
    }
  };
  visit(ast.program, false);
  return { elements, outside };
}

let missingTotal = 0;
for (const rel of files) {
  const oldCode = readOld(rel);
  const newCode = readNew(rel);
  if (oldCode == null) { console.log(`- ${rel}: (新檔案，無舊版可比對)`); continue; }
  if (newCode == null) { console.log(`- ${rel}: (檔案已不存在)`); continue; }
  let o, n;
  try { o = collect(oldCode, rel); n = collect(newCode, rel); }
  catch (e) { console.log(`! ${rel}: 解析失敗 ${e.message}`); missingTotal++; continue; }

  const lines = [];
  if (o.elements.length === n.elements.length) {
    o.elements.forEach((oe, i) => {
      const ne = n.elements[i];
      const miss = [...oe.layout].filter((t) => !ne.layout.has(t) && !allow.has(t));
      if (miss.length) lines.push(`  <${oe.name}>→<${ne.name}> #${i} (舊 L${oe.line} / 新 L${ne.line}): 缺少 ${miss.join(' ')}`);
    });
  } else {
    // 元素數量不同（拆/併了元素）：退而求其次，以整檔 token 多重集合比較
    lines.push(`  ! JSX 元素數量不同（舊 ${o.elements.length} / 新 ${n.elements.length}），改以整檔比對`);
    const count = (els) => {
      const m = new Map();
      els.forEach((e) => e.layout.forEach((t) => m.set(t, (m.get(t) || 0) + 1)));
      return m;
    };
    const oc = count(o.elements), nc = count(n.elements);
    for (const [t, c] of oc) if ((nc.get(t) || 0) < c && !allow.has(t)) lines.push(`  整檔: ${t} 舊 ${c} → 新 ${nc.get(t) || 0}`);
  }
  for (const [t, c] of o.outside) if ((n.outside.get(t) || 0) < c && !allow.has(t)) lines.push(`  非 className 字串: ${t} 舊 ${c} → 新 ${n.outside.get(t) || 0}`);

  if (lines.length) { console.log(`✗ ${rel}`); lines.forEach((l) => console.log(l)); missingTotal += lines.length; }
  else console.log(`✓ ${rel}`);
}
console.log(missingTotal ? `\nlayout-guard: ${missingTotal} 項版面 token 遺失` : '\nlayout-guard: OK');
process.exit(missingTotal ? 1 : 0);
