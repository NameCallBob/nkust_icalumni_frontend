import React, { useState, useEffect, useRef } from 'react';
import logo from 'assets/logo.png';
import { handleImageError, getImageSrc } from '../../utils/imageDefaults';
import { ChevronDown, LogIn, Menu, X } from 'lucide-react';

/**
 * 現代化深藍系友會導覽列（Tailwind/DaisyUI 重構，移除 css/nav.css 依賴）
 * 保留：捲動狀態、下拉(intro/member)、手機展開等全部互動邏輯與連結。
 */
const INTRO_LINKS = [
  { href: '/IC/intro', label: '簡介' },
  { href: '/IC/constitution', label: '章程' },
  { href: '/IC/structure', label: '組織' },
  { href: '/IC/joinUs', label: '入會方式' },
  { href: '/IC/contactUs', label: '聯絡我們' },
];
// 滑鼠離開後的寬限時間：允許游標短暫掠過選單邊界而不立刻關閉
const DROPDOWN_CLOSE_DELAY_MS = 180;

const NAV_LINKS = [
  { href: '/alumniList', label: '系友們' },
  { href: '/search', label: '公司查詢' },
  { href: '/recruit', label: '徵才啟示' },
];

function UserNav() {
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const closeTimer = useRef(null);
  const openedByHover = useRef(false);
  const desktopMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isDesktop = () => window.innerWidth >= 992;
  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  // 元件卸載時清掉待執行的關閉計時器，避免對已卸載元件 setState
  useEffect(() => cancelClose, []);

  // 開啟中才掛全域監聽：Esc 關閉、點擊選單以外的地方關閉（觸控裝置沒有 mouseleave 可依賴）
  useEffect(() => {
    if (!activeDropdown) return undefined;
    const closeNow = () => {
      cancelClose();
      openedByHover.current = false;
      setActiveDropdown(null);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeNow();
    };
    const onPointerDown = (e) => {
      if (desktopMenuRef.current && !desktopMenuRef.current.contains(e.target)) closeNow();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [activeDropdown]);

  const handleDropdownEnter = (id) => {
    if (!isDesktop()) return;
    cancelClose();
    openedByHover.current = true;
    setActiveDropdown(id);
  };
  const handleDropdownLeave = () => {
    if (!isDesktop()) return;
    cancelClose();
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      openedByHover.current = false;
      setActiveDropdown(null);
    }, DROPDOWN_CLOSE_DELAY_MS);
  };
  const handleNavItemClick = () => {
    if (window.innerWidth < 992) setExpanded(false);
  };
  const handleDropdownToggle = (id) => {
    cancelClose();
    // hover 已經把面板打開時，再點一下觸發鈕不該把它關掉——使用者的意圖是「開啟」而不是「收合」
    if (openedByHover.current && activeDropdown === id) {
      openedByHover.current = false;
      return;
    }
    openedByHover.current = false;
    setActiveDropdown(activeDropdown === id ? null : id);
  };
  const handleDropdownItemClick = () => {
    cancelClose();
    openedByHover.current = false;
    setActiveDropdown(null);
    setExpanded(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-[1030] transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 backdrop-blur-md shadow-[0_8px_30px_-12px_rgba(29,78,216,0.25)] border-b border-base-300/70'
            : 'bg-white border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4">
          <nav className="flex h-16 items-center justify-between">
            {/* 品牌：完整橫向 logo（含系友會名稱），以白底圓角承載使其於深藍底清晰 */}
            <a href="/" className="flex items-center min-w-0 shrink">
              <img
                src={getImageSrc(logo, 'default')}
                className="h-9 sm:h-11 w-auto max-w-[62vw] sm:max-w-[420px] object-contain"
                alt="國立高雄科技大學 智慧商務系系友會"
                onError={(e) => handleImageError(e, 'default')}
              />
            </a>

            {/* 手機選單鈕 */}
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={expanded}
              className="min-[992px]:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-base-content hover:bg-primary/10 hover:text-primary"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* 桌機選單 */}
            <div ref={desktopMenuRef} className="hidden min-[992px]:flex items-center gap-1">
              {/* 系友會介紹 */}
              <div
                className="relative"
                onMouseEnter={() => handleDropdownEnter('intro')}
                onMouseLeave={handleDropdownLeave}
              >
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-base-content/75 transition-colors hover:bg-primary/10 hover:text-primary"
                  onClick={() => handleDropdownToggle('intro')}
                  aria-haspopup="true"
                  aria-expanded={activeDropdown === 'intro'}
                >
                  系友會介紹 <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {activeDropdown === 'intro' && (
                  /* 外層只負責定位與「滑鼠橋接」：視覺間距用 pt-1（屬於本元素）而非 mt-1（元素外的死區），
                     否則游標從觸發鈕往下移動時會先落在誰都不屬於的 4px 空隙，觸發 mouseleave 把選單關掉。 */
                  <div className="absolute right-0 top-full z-[1050] w-40 pt-1">
                    <div className="rounded-xl border border-base-200 bg-base-100 py-1.5 shadow-xl">
                      {INTRO_LINKS.map((l) => (
                        <a
                          key={l.href}
                          href={l.href}
                          className="block px-4 py-2 text-sm text-base-content hover:bg-primary/10 hover:text-primary"
                          onClick={handleDropdownItemClick}
                        >
                          {l.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-base-content/75 transition-colors hover:bg-primary/10 hover:text-primary"
                  onClick={handleNavItemClick}
                >
                  {l.label}
                </a>
              ))}

              {/* 系友專區 */}
              <div
                className="relative"
                onMouseEnter={() => handleDropdownEnter('member')}
                onMouseLeave={handleDropdownLeave}
              >
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-base-content/75 transition-colors hover:bg-primary/10 hover:text-primary"
                  onClick={() => handleDropdownToggle('member')}
                  aria-haspopup="true"
                  aria-expanded={activeDropdown === 'member'}
                >
                  系友專區 <ChevronDown className="h-3.5 w-3.5" />
                </button>
                {activeDropdown === 'member' && (
                  /* 同上：pt-1 讓觸發鈕與面板之間的空隙仍屬於同一個 hover 區域 */
                  <div className="absolute right-0 top-full z-[1050] w-40 pt-1">
                    <div className="rounded-xl border border-base-200 bg-base-100 py-1.5 shadow-xl">
                      <a
                        href="/login"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-base-content hover:bg-primary/10 hover:text-primary"
                        onClick={handleDropdownItemClick}
                      >
                        <LogIn className="h-4 w-4" /> 登入
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </nav>
        </div>

        {/* 手機展開選單 */}
        {expanded && (
          <div className="min-[992px]:hidden border-t border-base-300 bg-white/95 backdrop-blur px-4 py-3 shadow-lg">
            <div className="text-primary text-xs font-medium px-2 pt-2 pb-1">系友會介紹</div>
            {INTRO_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-base-content/80 hover:bg-primary/10 hover:text-primary" onClick={handleDropdownItemClick}>
                {l.label}
              </a>
            ))}
            <div className="my-2 h-px bg-base-300" />
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-base-content/80 hover:bg-primary/10 hover:text-primary" onClick={handleNavItemClick}>
                {l.label}
              </a>
            ))}
            <div className="my-2 h-px bg-base-300" />
            <a href="/login" className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-base-content/80 hover:bg-primary/10 hover:text-primary" onClick={handleDropdownItemClick}>
              <LogIn className="h-4 w-4" /> 登入
            </a>
          </div>
        )}
      </header>

      {/* 佔位，避免內容被固定導覽列覆蓋 */}
      <div className="h-16" />
    </>
  );
}

export default UserNav;
