// Vite 設定（取代 CRA + CRACO）。
// 刻意維持與 CRA 時代相容的行為，讓應用程式碼、部署流程、預渲染腳本都不必跟著改：
//   - 輸出目錄仍是 build/，靜態資源仍放在 build/static/（scripts/prerender.mjs 與部署路徑不變）
//   - 開發伺服器仍是 3000 埠
//   - process.env.REACT_APP_* 照舊可用（見 define）
//   - import 'components/...' 這類以 src 為根的絕對路徑照舊可用（見 srcBaseUrl）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(rootDir, 'src');

// 還原 CRA 的 jsconfig `baseUrl: "src"`：src 底下的檔案可以寫 `import x from 'common/Axios'`。
// 只對「src 內的 importer」生效，避免攔截 node_modules 裡同名的套件（例如 css、utils）。
const srcRoots = new Set(fs.readdirSync(srcDir).map((n) => n.replace(/\.(jsx?|css)$/, '')));
function srcBaseUrl() {
  return {
    name: 'src-base-url',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!importer || !importer.startsWith(srcDir) || importer.includes('node_modules')) return null;
      if (source.startsWith('.') || source.startsWith('/') || source.startsWith('\0')) return null;
      if (!srcRoots.has(source.split('/')[0])) return null;
      return this.resolve(path.join(srcDir, source), importer, { ...options, skipSelf: true });
    },
  };
}

// 專案有 134 個 .js 檔直接寫 JSX（CRA 允許，Vite 預設不允許）。
// 為了不在一次遷移裡改名 134 個檔案、也不和工作目錄中尚未提交的修改打架，
// 這裡讓 src/ 內的 .js 以 JSX 模式轉譯；dev、build、Vitest 共用同一條路徑。
// 之後若想逐步改成 .jsx，這個 plugin 對 .jsx 檔不會有任何影響，可以安心漸進式改名。
function jsxInJs() {
  let useRefresh = false;
  return {
    name: 'jsx-in-js',
    enforce: 'pre',
    configResolved(config) {
      useRefresh = config.command === 'serve' && !process.env.VITEST;
    },
    async transform(code, id) {
      const file = id.split('?')[0];
      if (!file.startsWith(srcDir) || !file.endsWith('.js')) return null;
      // 用 lang 指定 JSX、而不是把檔名偽裝成 .jsx：偽裝檔名會讓 sourcemap 的來源指向不存在的 xxx.jsx，
      // 造成覆蓋率對不回原始檔（統計為 0/0）、錯誤堆疊與除錯路徑也都是錯的。
      return transformWithOxc(code, file, {
        lang: 'jsx',
        jsx: { runtime: 'automatic', development: useRefresh, refresh: useRefresh },
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // 沿用既有的 REACT_APP_ 前綴，.env 不必改名。
  const env = loadEnv(mode, rootDir, 'REACT_APP_');
  const define = {
    // 程式碼裡共 37 處直接讀 process.env.REACT_APP_BASE_URL；沒設定時給空字串，避免執行期 ReferenceError。
    'process.env.REACT_APP_BASE_URL': JSON.stringify(env.REACT_APP_BASE_URL ?? ''),
  };
  for (const [key, value] of Object.entries(env)) {
    define[`process.env.${key}`] = JSON.stringify(value);
  }

  return {
    plugins: [srcBaseUrl(), jsxInJs(), react()],
    define,
    optimizeDeps: {
      // 只從真正的入口掃描依賴；public/ 底下的 *-template.html 是設計用範本，不屬於應用程式。
      entries: ['index.html'],
      // 依賴掃描階段不會經過上面的 jsxInJs plugin，要在這裡同樣告訴 Rolldown：.js 可能含 JSX。
      rolldownOptions: { moduleTypes: { '.js': 'jsx' } },
    },
    server: { port: 3000, open: false },
    preview: { port: 3000 },
    build: {
      outDir: 'build',
      assetsDir: 'static', // 與 CRA 相同：build/static/…
      // 正式站不得公開 source map（e2e tests/security/client-security.spec.js 會驗）。
      sourcemap: false,
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/setupTests.js'],
      include: ['src/**/*.{test,spec}.{js,jsx}'],
      css: false,
      coverage: {
        provider: 'v8',
        reporter: ['text-summary', 'lcov', 'html'],
        // 只統計核心工具 / hook / API 層。含 JSX 的 .js 元件檔在「未被測試載入」時，Vitest 的覆蓋率流程
        // 不會經過上面的 jsxInJs plugin，會噴 PARSE_ERROR 洗版；而門檻本來就只針對這幾個目錄（不設全域門檻）。
        include: ['src/utils/**/*.{js,jsx}', 'src/hooks/**/*.{js,jsx}', 'src/common/**/*.{js,jsx}'],
        exclude: [
          'src/index.js',
          'src/reportWebVitals.js',
          'src/setupTests.js',
          'src/**/*.test.{js,jsx}',
          'src/**/__tests__/**',
          'src/assets/**',
        ],
        // 門檻沿用 package.json 原本的 jest.coverageThreshold。
        thresholds: {
          'src/utils/seoHelper.js': { statements: 80, branches: 70, functions: 80, lines: 80 },
          'src/utils/imageDefaults.js': { statements: 80, branches: 70, functions: 80, lines: 80 },
          'src/hooks/useRWD.js': { statements: 70, branches: 60, functions: 60, lines: 70 },
        },
      },
    },
  };
});
