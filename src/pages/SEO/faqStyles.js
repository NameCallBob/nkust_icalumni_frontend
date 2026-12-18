// SEO 頁 FAQ 手風琴（radio + peer-checked，無 JS）。全為語義 token 與版面 utility；
// 若日後 src/ui 新增 Accordion，請改用該 primitive 並刪除本檔。
export const FAQ_ITEM = 'relative overflow-hidden';
export const FAQ_INPUT =
  'peer absolute left-0 top-0 z-10 h-[3.75rem] w-full cursor-pointer appearance-none opacity-0';
export const FAQ_TITLE =
  "relative min-h-[3.75rem] w-full px-4 py-4 pr-12 after:absolute after:right-5 after:top-1/2 after:h-2 after:w-2 " +
  "after:-translate-y-[75%] after:rotate-45 after:border-b-2 after:border-r-2 after:border-fg-muted " +
  "after:transition-transform after:duration-calm after:content-[''] " +
  'peer-checked:after:-translate-y-[25%] peer-checked:after:-rotate-[135deg]';
export const FAQ_BODY = 'hidden px-4 pb-4 peer-checked:block';
