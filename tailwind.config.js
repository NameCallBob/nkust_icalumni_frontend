/** @type {import('tailwindcss').Config} */
// Tailwind v3 — NKUST 校友系統：白底 + 藍色主色
// Bootstrap 已完全移除 → preflight 開啟，提供完整 CSS base reset（新 UI 設計地基）。
const plugin = require('tailwindcss/plugin');

// 語義色：值來自 src/styles/tokens.css 的 R G B 變數，支援 /opacity 修飾詞。
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  corePlugins: {
    preflight: true,
  },
  theme: {
    extend: {
      fontFamily: {
        // 全站統一使用 Noto Sans TC（含原本用 font-serif 的標題）
        sans: ['Noto Sans TC', 'Noto Sans CJK TC', 'Source Han Sans TC', 'sans-serif'],
        serif: ['Noto Sans TC', 'Noto Sans CJK TC', 'Source Han Sans TC', 'sans-serif'],
      },
      // ── 新框架語義 token（唯一允許頁面使用的顏色/圓角/陰影）──────────
      colors: {
        surface: { DEFAULT: v('surface'), muted: v('surface-muted'), sunken: v('surface-sunken') },
        fg: { DEFAULT: v('fg'), muted: v('fg-muted'), subtle: v('fg-subtle'), 'on-brand': v('fg-on-brand') },
        line: { DEFAULT: v('line'), strong: v('line-strong') },
        brand: { DEFAULT: v('brand'), strong: v('brand-strong'), soft: v('brand-soft'), 'soft-fg': v('brand-soft-fg') },
        ok: { DEFAULT: v('ok'), soft: v('ok-soft') },
        warn: { DEFAULT: v('warn'), soft: v('warn-soft') },
        danger: { DEFAULT: v('danger'), soft: v('danger-soft') },
        notice: { DEFAULT: v('notice'), soft: v('notice-soft') },
      },
      borderRadius: {
        control: 'var(--r-control)',
        card: 'var(--r-card)',
        modal: 'var(--r-modal)',
        chip: 'var(--r-chip)',
      },
      backgroundImage: {
        hero: 'var(--gradient-hero)',
        'brand-text': 'var(--gradient-brand-text)',
        shine: 'var(--gradient-shine)',
      },
      transitionTimingFunction: { soft: 'var(--ease-soft)' },
      transitionDuration: { fast: 'var(--dur-fast)', calm: 'var(--dur)', slow: 'var(--dur-slow)' },
      zIndex: { nav: 'var(--z-nav)', modal: 'var(--z-modal)', toast: 'var(--z-toast)' },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        lift: 'var(--shadow-lift)',
        pop: 'var(--shadow-pop)',
        focus: 'var(--shadow-focus)',
        modal: '0 24px 60px -12px rgba(15,23,42,.45), 0 4px 16px rgba(30,58,138,.15)',
      },
      backdropBlur: { xs: '2px' },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-14px,0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        modalIn: {
          '0%': { opacity: '0', transform: 'translateY(16px) scale(.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        modalIn: 'modalIn .3s cubic-bezier(0,0,0.2,1)',
        floaty: 'floaty 7s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
      },
    },
  },
  plugins: [
        // 第三方元件的視覺覆寫（Toastify 覆寫與圖片載入失敗後備（img.image-error））；數值一律取自 tokens。
    plugin(({ addBase }) => {
      addBase({
        '.Toastify__toast-container': { zIndex: 'var(--z-toast)' },
        'img.image-error, img.safe-image': {
          backgroundColor: 'rgb(var(--c-surface))',
          minHeight: '80px',
          minWidth: '80px',
          display: 'block',
        },
        '.Toastify__toast': {
          borderRadius: 'var(--r-control)',
          boxShadow: 'var(--shadow-lift)',
          fontFamily: 'var(--font-sans)',
        },
      });
    }),
  ],
};
