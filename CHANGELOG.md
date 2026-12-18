# Changelog

本專案（NKUST 智商系友會前端）遵循 [語意化版本 SemVer](https://semver.org/lang/zh-TW/)：`主.次.修`。
- 主版號：不相容的改動（如整套樣式系統重做、認證契約改變）。
- 次版號：新增功能或大型重構。
- 修訂號：錯誤修正、資安修補、相依更新。
`v0.x` 為 2024-08 至 2026-12 的歷史里程碑，於 2026-12-18 依 git 歷史補上；`v1.0.0` 起為正式版本線。

## 前後端版本對照

| 前端 | 需要的後端 | 認證契約（依 `settings.py`／`Axios.js` 程式碼核對） |
|---|---|---|
| v1.0.0、v0.12.x | ≥ 後端 v1.0.0 | HttpOnly cookie（`withCredentials`）＋寫入請求帶 `X-CSRFToken`，前端不再送 Authorization |
| v0.1.0 – v0.11.x | 後端任一版 | `Authorization: Bearer`（後端 v0.5.0 起的 `CookieJWTAuthentication` 仍向下相容 Bearer） |

> 說明：以上依程式碼核對，並未逐版實際執行相容性測試；正式環境的實際搭配為前端 v1.0.0 + 後端 v1.0.0。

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

## 0.12.1 — 2026-12-16
- 僅使用商用授權字型。
- 未上傳圖片時，隱藏簡介／組織／入會頁的空白圖片區塊。

## 0.12.0 — 2026-12-11
- 前端改用 HttpOnly cookie 認證（對應後端 JWT cookie）。
- 全站導入骨架動畫取代載入 spinner。
- 清除 CSS 死碼並整頓全域 CSS 污染。
- 使用者管理：修改狀態後表格不再跳回第一頁；標題註記僅顯示已填寫完整資料者。

## 0.11.0 — 2026-12-07
- 建置由 CRA（react-scripts + CRACO + Jest）遷移至 Vite 8 + Vitest 5。
- 相依跨 major 升級（react-router 7、swiper 14、react-toastify 11 等）。

## 0.10.1 — 2026-08-30
- 前端單元測試、API 客戶端／登入測試、模組解析檢查，E2E 新增無障礙／SEO／資安檢查。
- CI：覆蓋率、相依弱點掃描。
- 資安：7 個頁面的 `dangerouslySetInnerHTML` 一律經 DOMPurify 消毒；E2E 憑證改由環境變數提供；`.gitignore` 強化。
- 修復自 6db0bec 起無法建置的問題與 react-toastify v10 崩潰。

## 0.10.0 — 2026-06-27
- 移除 Bootstrap／react-bootstrap／MUI／PrimeReact，改用 Tailwind + DaisyUI（P0–P4）。
- 全站重新設計：使用者端 33 頁、管理端 33 頁／元件、統一 Modal 內容元件、AdminPage 版型。
- 以 puppeteer 預渲染取代 react-snap（SEO）。

## 0.9.0 — 2025-05-22
- 遊客端介面重大改版並修復 RWD；管理端畫面重大改版，新增操作指引與總管理徵才頁。

## 0.8.0 — 2025-03-06
- 系友頁面新增職位查詢、手動分頁與父子類別查詢；新增防呆機制。
- 修復自身公司資料填寫與 API 串接；管理端帳號新增 Email 搜尋；電話驗證修正。
- 修正傑出系友顯示，重新設計網站介紹管理。

## 0.7.0 — 2024-12-30
- 彈跳廣告、帳號管理、官網輪播與系友介紹的漏洞修補。
- 產品頁（系友端與管理端）、管理端以 Excel 建立帳號。
- 導入 Google Analytics 與 SEO。

## 0.6.0 — 2024-12-10
- 使用者端與管理端新增系友資訊頁、傑出系友管理頁、精選系友。

## 0.5.0 — 2024-11-07
- 作者標記「version 0.5」：使用者端與管理端主要功能齊備。

## 0.4.0 — 2024-10-31
- 管理端完成：使用者管理、其他管理、文章、圖片管理；新增忘記密碼。

## 0.3.0 — 2024-10-21
- 使用者端完成與後端 API 串接。

## 0.2.0 — 2024-09-30
- 使用者端首頁完成；拆分 App 為使用者／管理端兩組路由。

## 0.1.0 — 2024-08-27
- 初版：以 Create React App 建立；官網、產品搜尋、登入。
