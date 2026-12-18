/** @type {import('tailwindcss').Config} */
// Tailwind v3 + DaisyUI v4 — NKUST 校友系統：白底 + 藍色主色
// Bootstrap 已完全移除 → preflight 開啟，提供完整 CSS base reset（新 UI 設計地基）。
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
      colors: {
        navy: {
          900: '#0f172a', // 文字用近黑
          800: '#1e293b',
          700: '#1e40af',
          600: '#1d4ed8', // 主藍
          500: '#3b82f6',
        },
        sky: {
          50: '#f4f8ff', // 全站淡藍底
          100: '#e6efff',
          200: '#cfe0ff',
        },
        gold: {
          600: '#a0781c',
          400: '#c9a84c',
        },
      },
      boxShadow: {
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
  plugins: [require('daisyui')],
  daisyui: {
    logs: false,
    // 本站只有亮色主題（白底為主）。DaisyUI 預設會在系統為深色模式時自動套用 dark 主題的
    // --fallback-* 變數，導致 text-base-content 變白字、但頁面仍是 bg-white → 文字看不見。
    // 關閉深色自動切換，確保任何裝置/瀏覽器深色模式下都維持 nkust 亮色主題。
    darkTheme: false,
    themes: [
      {
        nkust: {
          primary: '#1d4ed8', // 亮藍 - 主色（白底為主，藍色作重點）
          'primary-content': '#ffffff',
          secondary: '#2563eb', // 輔藍
          'secondary-content': '#ffffff',
          accent: '#0f766e', // 深綠 - 專業穩重
          'accent-content': '#ffffff',
          neutral: '#0f172a', // near-black navy
          'neutral-content': '#ffffff',
          'base-100': '#ffffff',
          'base-200': '#f4f8ff',
          'base-300': '#dbe6f7',
          'base-content': '#0f172a',
          info: '#0284c7',
          success: '#059669',
          warning: '#d97706',
          error: '#dc2626',
          '--rounded-box': '1rem',
          '--rounded-btn': '0.5rem',
          '--rounded-badge': '0.375rem',
          '--animation-btn': '0.25s',
          '--border-btn': '1px',
        },
      },
    ],
  },
};
