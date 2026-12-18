// ScrollManager.js - 路由跳轉時的捲動管理
// - 換頁（pathname 改變）：回到畫面最上方
// - 網址帶 #hash：捲動到對應元素（頁面為 lazy-load，元素可能稍後才出現，因此會重試）
// - 瀏覽器上一頁/下一頁（POP）：保留瀏覽器原生的位置還原
// - 僅 query string 改變（如搜尋/分頁篩選）：不重置捲動
import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const HASH_RETRY_INTERVAL = 100; // ms
const HASH_RETRY_LIMIT = 30; // 最多等待約 3 秒
const HEADER_OFFSET = 80; // 預留固定導覽列高度

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollToElement = (el) => {
  const top = el.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
  window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  // 讓鍵盤/螢幕閱讀器焦點同步移到目標位置
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
};

const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const prevPathname = useRef(pathname);

  useLayoutEffect(() => {
    const pathChanged = prevPathname.current !== pathname;
    prevPathname.current = pathname;

    // 有 hash：找到元素就捲過去，找不到就重試
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      let timer;
      const attempt = () => {
        const el = document.getElementById(id);
        if (el) {
          scrollToElement(el);
        } else if (tries++ < HASH_RETRY_LIMIT) {
          timer = setTimeout(attempt, HASH_RETRY_INTERVAL);
        } else {
          window.scrollTo(0, 0); // 找不到目標，退回頁面最上方
        }
      };
      attempt();
      return () => clearTimeout(timer);
    }

    // 上一頁/下一頁：頁面為 lazy-load，原生還原常失效，這裡不強制回頂以保留使用者脈絡
    if (navigationType === 'POP') return undefined;

    // 一般跳轉：換頁才回頂部（只改 query 不動）
    if (pathChanged) {
      window.scrollTo(0, 0);
    }
    return undefined;
  }, [pathname, hash, navigationType]);

  return null;
};

export default ScrollManager;
