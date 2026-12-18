/* 樣式紀律規則（WARNING；Purge 階段把 severity 改成 'error' 並併入 package.json 的 eslintConfig）。
   執行：npm run lint:style      （獨立於 npm run lint，不影響既有 --max-warnings=68）
   範圍：src/ 全部，但 src/ui/** 與 src/styles/** 免檢（視覺決策只能在那裡）。
   檢查 className / *ClassName 內的：原始色盤、舊 DaisyUI 色/元件 class、原始圓角、原始陰影、任意色值，
   以及 style={{}} 內的視覺屬性。版面類（flex/grid/gap/p-/m-/w-/h-/斷點…）與語義 token（bg-surface、text-fg、
   border-line、bg-brand、rounded-card、shadow-soft…）不受限。 */
const SEVERITY = 'error';

const CLS = "JSXAttribute[name.name=/^(className|[a-zA-Z]+ClassName)$/]";
const PALETTE =
  '(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|navy|gold)';
const COLOR_UTIL = '(bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration|accent|caret|placeholder|shadow)';
function PALETTE_RE() {
  return `(^|[\\s:!])-?${COLOR_UTIL}-(${PALETTE.slice(1, -1)}|white|black)(-[0-9]{2,3})?([\\s/]|$)`;
}
const defs = {
  palette: [PALETTE_RE(), '原始色盤 class（bg-blue-600 / text-slate-500 / bg-white …）。請用語義 token（bg-surface、text-fg-muted、border-line、bg-brand…）或 primitive。'],
  daisyColor: ['(^|[\\s:!])(bg|text|border|ring|from|to|via|fill|stroke|divide)-(base-[0-9]+|base-content|primary|secondary|accent|neutral|success|warning|error|info)(-content)?([\\s/]|$)', '舊 DaisyUI 語義色。請改用 bg-surface / text-fg / bg-brand / text-danger 等新 token。'],
  daisyComponent: ['(^|[\\s:])(btn|btn-[a-z-]+|card|card-[a-z-]+|modal|modal-[a-z-]+|badge|badge-[a-z-]+|input|input-[a-z-]+|select|select-[a-z-]+|textarea|textarea-bordered|alert|alert-[a-z-]+|loading|loading-[a-z-]+|join|join-item|tab|tabs|tab-[a-z-]+|table|table-[a-z-]+|form-control|label-text|label-text-alt|toggle|checkbox|radio|menu|dropdown|dropdown-content|collapse|collapse-[a-z-]+|steps|step|progress|avatar|tooltip|divider|hero-light|hero-grid|card-lift|btn-shine|text-gradient-blue)([\\s]|$)', '舊 DaisyUI / 全域 class。請換成 src/ui primitive（見 STYLEGUIDE.md「舊→新對照」）。'],
  rounded: ['(^|[\\s:!])rounded(-[trbl]{1,2})?(-(sm|md|lg|xl|2xl|3xl|full))?([\\s]|$)', '原始圓角。請用 rounded-control / rounded-card / rounded-modal / rounded-chip，或交給 primitive。'],
  shadow: ['(^|[\\s:!])shadow(-(sm|md|lg|xl|2xl|inner|modal))?([\\s]|$)', '原始陰影。請用 shadow-soft / shadow-lift / shadow-pop，或交給 primitive。'],
  arbitrary: ['-\\[(#|rgb|hsl|oklch|color:|length:var)', '任意色值（[#hex] / [rgb()]）。顏色只能來自 tokens.css。'],
};
const restricted = [];
for (const [, [re, msg]] of Object.entries(defs)) {
  const rx = re.replace(/\//g, '\\/');
  restricted.push({ selector: `${CLS} Literal[value=/${rx}/]`, message: msg });
  restricted.push({ selector: `${CLS} TemplateElement[value.raw=/${rx}/]`, message: msg });
}
restricted.push({
  selector:
    "JSXAttribute[name.name='style'] Property[key.name=/^(color|background|backgroundColor|backgroundImage|border|borderColor|borderRadius|boxShadow|fontFamily|fontWeight|opacity|filter|backdropFilter|textShadow|outline|outlineColor|fill|stroke)$/]",
  message: '視覺 inline style。視覺決策只能在 src/ui（或 tokens）；inline style 僅限動態版面值（width/height/transform…）。',
});

restricted.push({
  selector: "ImportDeclaration[source.value=/\\.css$/]",
  message: '.css 只能在 src/styles/ 內匯入（第三方 CSS 只允許寫在 src/styles/vendor.js；.module.css 已廢止）。',
});

module.exports = {
  root: true,
  ignorePatterns: ['**/__tests__/**', '**/*.test.js', '**/*.spec.js'],
  parser: '@babel/eslint-parser',
  parserOptions: {
    requireConfigFile: false,
    babelOptions: { presets: ['@babel/preset-react'] },
    ecmaVersion: 2022,
    sourceType: 'module',
  },
  env: { browser: true, es2022: true, node: true },
  rules: { 'no-restricted-syntax': [SEVERITY, ...restricted] },
  overrides: [
    { files: ['src/ui/**', 'src/styles/**', 'src/index.js'], rules: { 'no-restricted-syntax': 'off' } },
    { files: ['**/__tests__/**', '**/*.test.js', '**/*.spec.js'], rules: { 'no-restricted-syntax': 'off' } },
  ],
};
