import React from "react";
import {
  BsGeoAlt,
  BsTelephone,
  BsEnvelope,
  BsFacebook,
  BsLine,
  BsInstagram,
} from "react-icons/bs";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-[100] clear-both w-full overflow-hidden border-t border-line bg-gradient-to-b from-surface to-surface-muted pt-12 text-fg-muted min-[769px]:pt-16">
      <div className="hidden">
        <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
      
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-5 pb-10 min-[769px]:px-8 min-[769px]:pb-12">
        <div className="border-b border-line pb-8 text-center">
          <div className="mb-2 text-[2rem] font-bold tracking-[4px] text-brand">NKUST</div>
          <div className="text-base tracking-[0.05em] text-fg-muted">智慧商務系 系友會</div>
        </div>
        
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-8">
          <div className="flex flex-col gap-4">
            <div className="border-b-2 border-line pb-2 text-[0.8rem] font-semibold tracking-[0.08em] text-fg">聯絡我們</div>
            <div className="flex flex-col gap-[0.6rem]">
              <div className="flex items-center gap-[0.65rem] text-sm text-fg-muted transition-colors duration-calm hover:text-brand"><BsGeoAlt className="inline-block" /> 807高雄市三民區建工路415號</div>
              <div className="flex items-center gap-[0.65rem] text-sm text-fg-muted transition-colors duration-calm hover:text-brand"><BsTelephone className="inline-block" /> 07-3814526 轉 17501</div>
              <div className="flex items-center gap-[0.65rem] text-sm text-fg-muted transition-colors duration-calm hover:text-brand"><BsEnvelope className="inline-block" /> icdaa2019@nkust.edu.tw</div>
            </div>
          </div>
          
          <div className="flex flex-col gap-4">
            <div className="border-b-2 border-line pb-2 text-[0.8rem] font-semibold tracking-[0.08em] text-fg">官方網站</div>
            <div className="flex flex-col gap-[0.6rem]">
              <a href="https://www.nkust.edu.tw/" className="relative pl-3 text-sm text-fg-muted transition-colors duration-calm before:absolute before:left-0 before:text-fg-subtle before:transition-colors before:content-['›'] hover:text-brand hover:before:text-brand">
                <span>國立高雄科技大學</span>
              </a>
              <a href="https://ic.nkust.edu.tw/" className="relative pl-3 text-sm text-fg-muted transition-colors duration-calm before:absolute before:left-0 before:text-fg-subtle before:transition-colors before:content-['›'] hover:text-brand hover:before:text-brand">
                <span>智慧商務系</span>
              </a>
              <a href="https://bis.nkust.edu.tw/index.php" className="relative pl-3 text-sm text-fg-muted transition-colors duration-calm before:absolute before:left-0 before:text-fg-subtle before:transition-colors before:content-['›'] hover:text-brand hover:before:text-brand">
                <span>商業智慧學院</span>
              </a>
            </div>
          </div>
          
          <div className="flex flex-col gap-4">
            <div className="border-b-2 border-line pb-2 text-[0.8rem] font-semibold tracking-[0.08em] text-fg">關注我們</div>
            <div className="flex flex-wrap gap-3">
              <a className="flex h-[38px] w-[38px] items-center justify-center rounded-chip border border-line-strong bg-surface text-brand transition-all duration-calm hover:-translate-y-[3px] hover:bg-brand hover:text-fg-on-brand hover:shadow-lift" href="https://www.facebook.com/ic.nkust/?locale=zh_TW" aria-label="Facebook">
                <BsFacebook />
              </a>
              <a className="flex h-[38px] w-[38px] items-center justify-center rounded-chip border border-line-strong bg-surface text-brand transition-all duration-calm hover:-translate-y-[3px] hover:bg-brand hover:text-fg-on-brand hover:shadow-lift" href="https://line.me/R/ti/p/@261cygls" aria-label="Line">
                <BsLine />
              </a>
              <a className="flex h-[38px] w-[38px] items-center justify-center rounded-chip border border-line-strong bg-surface text-brand transition-all duration-calm hover:-translate-y-[3px] hover:bg-brand hover:text-fg-on-brand hover:shadow-lift" href="https://www.instagram.com/ic.nkust/" aria-label="Instagram">
                <BsInstagram />
              </a>
              <a className="flex h-[38px] w-[38px] items-center justify-center rounded-chip border border-line-strong bg-surface text-brand transition-all duration-calm hover:-translate-y-[3px] hover:bg-brand hover:text-fg-on-brand hover:shadow-lift" href="mailto:icdaa2019@nkust.edu.tw" aria-label="Email">
                <BsEnvelope />
              </a>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mx-auto flex max-w-[1200px] flex-col flex-wrap items-center justify-between gap-2 border-t border-line px-8 py-5 text-center min-[769px]:flex-row min-[769px]:gap-3 min-[769px]:text-left">
        <div className="text-[0.8rem] text-fg-subtle">Copyright © {year} 國立高雄科技大學 智慧商務系 系友會</div>
        <a href="/website/terms/" className="text-[0.8rem] text-fg-subtle transition-colors duration-calm hover:text-brand">網站使用條款</a>
      </div>
    </footer>
  );
};

export default Footer;