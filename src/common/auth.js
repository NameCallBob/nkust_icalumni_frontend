/**
 * 前端登入狀態管理（cookie 版）。
 *
 * 憑證（access token）由後端以 HttpOnly cookie 交付，JS 讀不到、也不該存。
 * 這裡只保管「非憑證」的 UI 狀態：
 *   - csrf：後端回傳的 CSRF token，寫入請求帶進 X-CSRFToken。
 *           前後端不同網域，JS 讀不到 API 網域的 csrftoken cookie，所以由 body 取得。
 *   - super / expiry：僅供畫面顯示與提前提示，真正的授權永遠以後端為準。
 */
const KEYS = { csrf: 'csrf', super: 'super', expiry: 'expiry', issuedAt: 'issuedAt' };

// 需與後端 SIMPLE_JWT.ACCESS_TOKEN_LIFETIME（3 小時）以及 cookie max_age 一致。
export const SESSION_SECONDS = 3 * 60 * 60;

const SAFE_METHODS = ['get', 'head', 'options'];
export const isSafeMethod = (method = 'get') => SAFE_METHODS.includes(String(method).toLowerCase());

export function saveSession({ isSuper, csrf }) {
  const now = Math.floor(Date.now() / 1000);
  window.localStorage.setItem(KEYS.super, String(!!isSuper));
  window.localStorage.setItem(KEYS.issuedAt, String(now));
  window.localStorage.setItem(KEYS.expiry, String(now + SESSION_SECONDS));
  if (csrf) window.sessionStorage.setItem(KEYS.csrf, csrf);
  // 清掉舊版（localStorage 存 token 時代）遺留的憑證，避免 XSS 竊取與 "Bearer undefined"。
  window.localStorage.removeItem('jwt');
}

export function updateCsrf(csrf) {
  if (csrf) window.sessionStorage.setItem(KEYS.csrf, csrf);
}

export function clearSession() {
  window.localStorage.removeItem('jwt');
  Object.values(KEYS).forEach((k) => {
    window.localStorage.removeItem(k);
    window.sessionStorage.removeItem(k);
  });
}

/** 清除舊版遺留的 localStorage token（App 啟動時呼叫一次）。 */
export function purgeLegacyToken() {
  window.localStorage.removeItem('jwt');
}

export function getCsrf() {
  const stored = window.sessionStorage.getItem(KEYS.csrf);
  if (stored) return stored;
  // 同網域（例如本機開發）時可直接讀 csrftoken cookie。
  const m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

export const isSuperUser = () => window.localStorage.getItem(KEYS.super) === 'true';

export function isSessionExpired() {
  const expiry = Number(window.localStorage.getItem(KEYS.expiry));
  if (!expiry) return true;
  return Math.floor(Date.now() / 1000) >= expiry;
}
