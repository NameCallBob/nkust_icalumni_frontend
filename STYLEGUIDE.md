# NKUST 系友網站樣式指南（柔和圓潤）

> 視覺語言：**純白頁面底、大圓角、低透明度柔影、淡藍 chip、單一藍色主色、平靜的轉場**。不支援深色模式。

## 1. 原則

1. **原始值只存在 `src/styles/tokens.css`**（色碼、rem、陰影）。其他地方一律用語義 token。
2. **所有視覺決策只存在 `src/ui/*`**。頁面與功能元件 = primitive + 版面 utility + 語義 token utility。
3. **版面 vs 視覺**：頁面可寫版面 utility（`flex grid gap-* p-* m-* w-* h-* sm:/md:/lg: relative overflow-* aspect-* object-*`），不可寫視覺 utility（原始色盤、圓角、陰影、hex、視覺 inline style）。
4. 新框架**不改任何邏輯**：換成 primitive 時，原本的 `type/disabled/onClick/ref/aria-*/name/id/value…` 全數原樣轉發（primitive 皆 `forwardRef` + `...rest`）。
5. 不依賴 clsx/cva/tailwind-merge：使用 `src/ui/cn.js` 的 `cn()` 與 `variants()`。

## 2. 檔案結構

```
src/styles/tokens.css   唯一原始值（CSS 變數）
src/styles/base.css     最小 reset + 排版（元素/#root 選擇器，@layer base）+ 共用 keyframes（fadeIn / fadeInUp / fa-progress）
src/styles/tailwind.css @tailwind 指令 + 匯入 tokens/base
src/styles/vendor.js    第三方 CSS 唯一匯入點
src/ui/*                primitives，`import { Button } from 'ui'`
tailwind.config.js      語義 token → CSS 變數
.eslintrc.style.cjs     樣式紀律規則（npm run lint:style）
scripts/guards/*        layout-guard / logic-guard
```

## 3. Token 對照表

| 類別 | Tailwind 用法 | 說明 |
|---|---|---|
| 表面 | `bg-surface` `bg-surface-muted` `bg-surface-sunken` | 白 / 淡藍白 / 更深一階（skeleton、disabled） |
| 文字 | `text-fg` `text-fg-muted` `text-fg-subtle` `text-fg-on-brand` | 主 / 次 / 說明 / 主色底上的字 |
| 邊線 | `border-line` `border-line-strong` | 帶藍調淡灰 |
| 主色 | `bg-brand` `text-brand` `bg-brand-strong` `bg-brand-soft` `text-brand-soft-fg` | 唯一藍；soft = chip 底 |
| 狀態 | `bg-ok` `bg-ok-soft` `text-ok`；`warn`；`danger`；`notice` | 皆有 `-soft` 底；支援 `/10` 透明度 |
| 圓角 | `rounded-control`(0.875rem) `rounded-card`(1.5rem) `rounded-modal`(1.75rem) `rounded-chip`(pill) | |
| 陰影 | `shadow-soft` `shadow-lift` `shadow-pop` `shadow-focus` | 低透明度帶藍 |
| 背景 | `bg-hero` `bg-brand-text`(搭配 `bg-clip-text text-transparent`) `bg-shine` | |
| 動態 | `duration-fast/calm/slow` `ease-soft` | 150/250/400ms |
| 層級 | `z-nav` `z-modal` `z-toast` | |

色彩變數為 `R G B` 三原色（`--c-brand: 37 99 235`），所以 `bg-brand/10`、`border-brand/30` 可用。

## 4. Primitive 目錄（`import { … } from 'ui'`）

| Primitive | 主要 props |
|---|---|
| `Button` | `variant` primary\|secondary\|soft\|outline\|ghost\|danger\|success\|link（相容 accent/error）· `size` sm\|md\|lg · `block` · `loading` · `iconOnly` · `shine` · `as` · 預設 `type="button"` |
| `Card`(+`CardHeader/CardBody/CardFooter`) | `as` · `padding` none\|sm\|md\|lg · `tone` plain\|muted\|soft · `hover` · `interactive` |
| `Input` `Textarea` `Select` `Checkbox` `Radio` `Switch` | `invalid`；Input/Select `size`；其餘 props 原樣轉發 |
| `Field`（相容舊） / `FormField` | Field：`as` input\|textarea\|select · `label` `required` `error` `help`；FormField 為任意控制項的 label/error 包裝 |
| `Badge` | `variant` neutral\|primary\|secondary\|success\|warning\|error\|info · `soft` · `size` |
| `Chip` | `active` · `as`（可點選膠囊） |
| `Modal`（= AppModal 外觀） + `ModalSection/ModalGrid/InfoItem/ModalActions` | `show onHide title icon size footer steps currentStep closeOnBackdrop hideClose` |
| `Section` / `SectionTitle` | `title subtitle eyebrow center width tone` |
| `PageHero` | `eyebrow title subtitle align size` |
| `PageHeader` `AdminPage` `StatCard` `Toolbar` `EmptyState` | 與舊 `components/common/ui` 相同 |
| `DataTable` | `columns data rowKey loading empty onRowClick`（桌機表格 / 手機卡片） |
| `Table` `TableWrap` | `zebra hover compact`；取代 `<table className="table">` |
| `Pagination` `PageGroup` `PageButton` `paginateProps` | 完整分頁 / 沿用既有 handler 的按鈕 / react-paginate className 組 |
| `Alert` | `variant` info\|success\|warning\|error · `icon`（不自動加 role） |
| `Tabs` `Tab` | `active` |
| `Spinner` | `size` sm\|md\|lg · `center` · `label` |
| `Skeleton*` | 同舊 `components/common/skeleton` 全部 export |
| `Divider` `Avatar` `Progress` `Tooltip` `GradientText` `Container` `Prose` `Splash` `MenuPanel` `MenuItem` | 見 `src/ui/Misc.js` |

相容層（`components/common/ui|skeleton|AppModal|PageHero`）已刪除，一律 `import { ... } from 'ui'`（舊 AppModal 即 `Modal`）。

**全專案僅剩三支第一方 CSS**：`src/styles/{tokens,base,tailwind}.css`；第三方 CSS 只在 `src/styles/vendor.js`。DaisyUI、`App.css`、`index.css`、`src/css/**`、`*.module.css`、`legacy.css`、`utils/CriticalCSS.js` 已移除。圖片載入失敗後備 `img.image-error` / `img.safe-image` 與 Toastify 覆寫放在 `tailwind.config.js` 的 vendor plugin。字型僅用 Noto（OFL），遵循 commit 83d9467 的商用授權政策，不得新增專有字型 fallback。

## 5. 新增頁面 / 元件

```jsx
import { PageHero, Section, Card, Button } from 'ui';

export default function DemoPage() {
  return (
    <>
      <PageHero title="標題" subtitle="副標" />
      <Section title="區塊">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card hover><p className="text-fg-muted">內容</p><Button variant="primary" onClick={go}>前往</Button></Card>
        </div>
      </Section>
    </>
  );
}
```
需要全新視覺樣式（例如新的卡片變體）→ 在 `src/ui` 新增/擴充 primitive，不要在頁面裡拼視覺 class。

## 6. 禁止事項（`npm run lint:style` 會警告）

- 原始色盤 `bg-blue-600 text-slate-500 bg-white border-gray-200`、舊 DaisyUI 色 `bg-base-100 text-primary`
- 舊 DaisyUI/全域 class：`btn card modal badge table input select alert loading join tab hero-light card-lift btn-shine text-gradient-blue …`
- 原始圓角 `rounded rounded-lg rounded-2xl rounded-full`、原始陰影 `shadow shadow-lg`
- 任意色值 `bg-[#fff]` `text-[rgb(...)]`
- 視覺 inline style（`color/background/border/boxShadow/borderRadius/fontFamily/opacity…`）；動態版面值（width/height/transform）允許
- 在 `src/styles` 之外 `import '*.css'`；新增 `.module.css`
- 在頁面中改任何 API/hook/handler/文字/aria/name/id/type（樣式遷移不得碰）

## 7. Vendor CSS 政策

`react-toastify / quill / tippy / yet-another-react-lightbox / slick / swiper` 只在 `src/styles/vendor.js` 匯入（由 `src/index.js` 載入）。對它們的視覺覆寫寫在 `tailwind.config.js` 的 vendor plugin，數值取自 tokens。

## 8. 舊 → 新對照食譜

| 舊 | 新 |
|---|---|
| `<button className="btn btn-primary">` | `<Button variant="primary">` |
| `btn btn-primary btn-sm / btn-lg` | `<Button size="sm\|lg">` |
| `btn btn-outline` / `btn-outline btn-primary` | `<Button variant="outline">` |
| `btn btn-ghost` / `btn-link` | `<Button variant="ghost\|link">` |
| `btn btn-error` / `btn-success` / `btn-warning` | `variant="danger"` / `"success"` / `"soft"` |
| `btn btn-secondary/accent` | `variant="secondary"` |
| `btn-circle` / icon button | `<Button variant="ghost" iconOnly>` |
| `btn w-full` | `<Button block>` |
| `btn-shine` | `<Button shine>` |
| `btn` 內 `<span className="loading loading-spinner">` | `<Button loading>`（會 disabled！僅在原本就 disabled 時使用）或 `<Spinner size="sm" />` |
| `join` + `join-item btn` + `btn-active` | `<PageGroup><PageButton active={…}>` |
| `card bg-base-100 shadow` / `card-body` | `<Card>` / `<Card padding="…">`；子區塊 `CardBody/CardHeader/CardFooter` |
| `card-lift` | `<Card hover>`（或 `interactive`） |
| `card-bordered` | `<Card>`（預設有邊線） |
| `badge badge-success` | `<Badge variant="success">`（`soft={false}` 為實心） |
| 篩選膠囊 / 標籤 | `<Chip active>` |
| `input input-bordered w-full` | `<Input />`（`w-full` 已內建） |
| `select select-bordered` | `<Select>` |
| `textarea textarea-bordered` | `<Textarea />` |
| `checkbox` / `radio` / `toggle` | `<Checkbox/>` `<Radio/>` `<Switch/>` |
| `form-control` + `label` + `label-text` | `<FormField label required error help>` |
| `label-text-alt` | `FormField` 的 `help` / `error` |
| `table table-zebra` | `<TableWrap><Table zebra>…` |
| `modal` / AppModal | `<Modal …>`（props 同 AppModal） |
| `alert alert-info/warning/error` | `<Alert variant="info\|warning\|error">` |
| `tabs tab tab-active` | `<Tabs><Tab active>` |
| `loading loading-spinner` | `<Spinner>` |
| `skeleton` / `animate-pulse bg-base-300` | `<Skeleton className="h-4 w-1/2" />` |
| `tooltip` + `data-tip` | `<Tooltip tip="…">` |
| `dropdown-content` / `menu` | `<MenuPanel>` + `<MenuItem>` |
| `avatar` / `progress` / `divider` | `<Avatar>` `<Progress value>` `<Divider>` |
| `hero-light` + `hero-grid` | `<PageHero>`（或 `bg-hero`） |
| `text-gradient-blue` | `<GradientText>` |
| Bootstrap 殘留 `container` | `<Container width>`（版面 `container` utility 仍可用）；`row/col-*` → `grid` + `grid-cols-*`/`col-span-*` |
| 長文/Quill HTML | `<Prose>` 包住 |
| PageLoader | `<Splash exiting>` 為殼，內容用 `text-fg`/`text-brand`；`@keyframes` 以 Tailwind `animate-*` 取代 |
| ErrorBoundary / SectionDivider / FeaturedAlumni 的 `.module.css` | 用 primitive（`Card`/`Alert`/`Divider`/`Button`）+ 語義 utility 重寫，之後刪 css |
| `bg-base-200` 區塊底 | `bg-surface-muted`；`bg-base-100` → `bg-surface` |
| `text-base-content/60` | `text-fg-muted`；`/40` → `text-fg-subtle` |
| `border-base-300` | `border-line` |
| `text-primary` / `bg-primary/10` | `text-brand` / `bg-brand-soft`（或 `bg-brand/10`） |
| `text-error/success/warning` | `text-danger/ok/warn` |
| `rounded-2xl` / `rounded-xl` | `rounded-card` / `rounded-control` |
| `shadow-sm/lg` | `shadow-soft` / `shadow-lift` |

⚠ 換裝注意：舊 `<button>` 沒寫 `type` 且在 `<form>` 內 = submit；`Button` 預設 `type="button"`，這種情況必須明寫 `type="submit"`（logic-guard 會檢查）。`Button loading` 會同時 disabled，不要為了視覺加 `loading`。

## 9. Guard 使用

```bash
npm run guard                          # 相對 pre-css-reset 的所有變更檔，layout + logic
npm run guard -- src/pages/X.js        # 指定檔
npm run guard:layout -- [--allow=w-full,p-4] src/pages/X.js   # 舊有版面 token 在新檔遺失者
npm run guard:logic  -- [--verbose] src/pages/X.js            # 剝除樣式後仍有差異者（含 API/props/文字/hooks）
npm run lint:style                     # 樣式紀律（severity = error，須 0 違規）
```
`layout-guard` 以 JSX 元素順序配對；`<Button block>` 視為已有 `w-full`。primitive 內建的版面（如 Input 的 `w-full`）若造成「遺失」，用 `--allow=` 明確放行並於 PR 說明。`logic-guard` 會遮蔽換成 primitive 的標籤名與純樣式 prop（`variant/size/tone/padding/hover/block/shine/soft/active/invalid/zebra/compact/center/width/align/accent`），其他差異一律回報。
