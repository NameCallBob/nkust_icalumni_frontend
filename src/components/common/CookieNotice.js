import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'cookieNoticeAck';

/**
 * Cookie 告知列。
 * 本站使用的 Cookie 為功能運作所必需（登入驗證、CSRF 防護），無法停用，
 * 因此這裡是「告知」而非「同意開關」；使用者按「我知道了」後不再顯示。
 */
const CookieNotice = () => {
  const [visible, setVisible] = useState(() => {
    try {
      return !window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return true;
    }
  });

  if (!visible) return null;

  const acknowledge = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {
      /* 隱私模式無法寫入時，僅本次關閉 */
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie 使用告知"
      className="fixed bottom-0 inset-x-0 z-[9999] bg-base-100 border-t border-base-300 shadow-lg px-4 py-3"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-3">
        <p className="text-sm text-base-content/80 leading-relaxed flex-1">
          本網站使用 Cookie。為維持登入狀態與資安防護（驗證憑證、CSRF 防護），
          系統會<strong>強制使用</strong>功能性 Cookie，此類 Cookie 為網站運作所必需，無法停用；
          若您於瀏覽器封鎖 Cookie，將無法登入與使用管理功能。
          本站另使用 Google Analytics 統計瀏覽流量。詳見
          <Link to="/website/terms/" className="link link-primary mx-1">使用條款</Link>。
        </p>
        <button type="button" className="btn btn-primary btn-sm" onClick={acknowledge}>
          我知道了
        </button>
      </div>
    </div>
  );
};

export default CookieNotice;
