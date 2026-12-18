# Changelog

## 1.0.0 — 2026-12-18

樣式系統全面重做（柔和圓潤、純白底、僅淺色模式）。API、資料流、路由與文字內容不變。

### 變更
- 刪除全部舊第一方 CSS（12 個檔案、1603 行），改為 `src/styles/` 下 3 個檔案：
  `tokens.css`（唯一放原始值的地方）、`base.css`、`tailwind.css`；第三方套件樣式集中於 `src/styles/vendor.js`。
- 移除 DaisyUI，新增自建元件庫 `src/ui/*`（Button、Card、Input、Modal、DataTable…），視覺決策只在此處。
- 113 個檔案的 className 改為使用 `src/ui` 元件 + 語意 token + 版面 utilities。
- 新增 ESLint 規則（`.eslintrc.style.cjs`，`npm run lint:style`）：禁止在 `src/ui` 以外使用原始色碼 / 調色盤 / 視覺 inline style。
- 新增靜態檢查 `scripts/guards/`（`npm run guard`）：layout-guard、logic-guard。
- 新增 `STYLEGUIDE.md` 說明設計原則與元件目錄。

### 修正
- 修正切換到未預渲染路由時，首頁內容卡在畫面且無法操作的問題（hydrate 對不上內容）。
  `src/index.js` 現在僅在「預渲染路由 == 目前網址」時才 hydrate。

### 移除
- 不再預渲染：`package.json` 移除 `postbuild`（`scripts/prerender.mjs` 保留但不自動執行）。
  線上不再提供各路由的預渲染 HTML，所有路由由前端正常渲染。
- 移除 `utils/CriticalCSS.js`（執行期注入 CSS）。

### 部署備註
- 部署為手動：`npm run build` → 備份 webroot（`backup_icalumni_webroot_<日期>`）→ 覆蓋 `/var/www/html/icalumni`。
- 回滾：以備份覆蓋回 webroot。
