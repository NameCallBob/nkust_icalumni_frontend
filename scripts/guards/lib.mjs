// 共用工具：讀取 pre-css-reset 舊檔、解析 JSX、走訪 AST、列出變更檔。
// 依賴 node_modules 內既有的 @babel/parser、@babel/generator（eslint-config-react-app 的傳遞依賴），不新增套件。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
export const parser = require('@babel/parser');
const gen = require('@babel/generator');
export const generate = gen.default ?? gen;

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const BASE_REF = process.env.GUARD_BASE || 'pre-css-reset';

export function relPath(f) {
  return path.relative(ROOT, path.resolve(process.cwd(), f)).split(path.sep).join('/');
}

export function readOld(rel) {
  try {
    return execFileSync('git', ['show', `${BASE_REF}:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null; // 舊分支沒有此檔（新檔案）
  }
}

export function readNew(rel) {
  const p = path.join(ROOT, rel);
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
}

export function parse(code, rel) {
  return parser.parse(code, {
    sourceType: 'module',
    sourceFilename: rel,
    plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator', 'dynamicImport', 'objectRestSpread'],
    errorRecovery: false,
  });
}

/** 深度優先、依原始碼順序走訪；visit(node, parent, key) 回傳 false 可略過子樹。 */
export function walk(node, visit, parent = null, key = null) {
  if (!node || typeof node.type !== 'string') return;
  if (visit(node, parent, key) === false) return;
  for (const k of Object.keys(node)) {
    if (k === 'loc' || k === 'extra' || k.endsWith('Comments')) continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && walk(c, visit, node, k));
    else if (v && typeof v.type === 'string') walk(v, visit, node, k);
  }
}

export function jsxName(n) {
  if (!n) return '';
  if (n.type === 'JSXIdentifier') return n.name;
  if (n.type === 'JSXMemberExpression') return `${jsxName(n.object)}.${jsxName(n.property)}`;
  if (n.type === 'JSXNamespacedName') return `${n.namespace.name}:${n.name.name}`;
  return '';
}

/** 將 CLI 參數展開為 repo 相對路徑（只留 .js/.jsx，略過 src/ui 與 styles——它們是新框架本身）。 */
export function expandArgs(args) {
  return args.map(relPath).filter((f) => /\.(js|jsx)$/.test(f));
}

export function changedFiles() {
  const out = (args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
  const set = new Set([
    ...out(['diff', '--name-only', '--diff-filter=AM', BASE_REF, '--', 'src']),
    ...out(['ls-files', '--others', '--exclude-standard', 'src']),
  ]);
  return [...set].filter((f) => /\.(js|jsx)$/.test(f) && !f.startsWith('src/ui/') && !f.startsWith('src/styles/')).sort();
}
