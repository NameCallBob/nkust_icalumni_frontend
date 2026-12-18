import React from 'react';
import { cn } from './cn';

/**
 * 分頁。三種用法：
 * 1) <Pagination page totalPages onPageChange />   完整分頁列（首/上/頁碼/下/末）
 * 2) <PageGroup><PageButton active onClick>1</PageButton>…</PageGroup>   沿用既有按鈕與 handler（取代 join / join-item btn）
 * 3) <ReactPaginate {...paginateProps} />    react-paginate 的 className props（取代舊 CSS 選擇器）
 */
export function PageGroup({ className, children, ...rest }) {
  return (
    <div className={cn('inline-flex flex-wrap items-center justify-center gap-1.5', className)} {...rest}>
      {children}
    </div>
  );
}

export const PageButton = React.forwardRef(function PageButton({ active = false, className, children, type = 'button', ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex h-10 min-w-[2.5rem] items-center justify-center rounded-control border px-3 text-sm font-medium',
        'transition-all duration-calm ease-soft focus-visible:outline-none focus-visible:shadow-focus',
        'disabled:pointer-events-none disabled:opacity-40',
        active
          ? 'border-brand bg-brand text-fg-on-brand shadow-soft'
          : 'border-line bg-surface text-fg-muted hover:border-brand/40 hover:bg-brand-soft hover:text-brand-soft-fg',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});

export default function Pagination({ page, totalPages, onPageChange, className }) {
  const go = (p) => onPageChange?.(Math.min(Math.max(p, 1), totalPages));
  return (
    <PageGroup className={className}>
      <PageButton onClick={() => go(1)} disabled={page === 1} aria-label="第一頁">«</PageButton>
      <PageButton onClick={() => go(page - 1)} disabled={page === 1} aria-label="上一頁">‹</PageButton>
      {Array.from({ length: totalPages }, (_, i) => (
        <PageButton key={i + 1} active={page === i + 1} onClick={() => go(i + 1)}>
          {i + 1}
        </PageButton>
      ))}
      <PageButton onClick={() => go(page + 1)} disabled={page === totalPages} aria-label="下一頁">›</PageButton>
      <PageButton onClick={() => go(totalPages)} disabled={page === totalPages} aria-label="最後一頁">»</PageButton>
    </PageGroup>
  );
}

/** react-paginate 專用 className 組：<ReactPaginate {...paginateProps} …原本的 props /> */
const LINK =
  'inline-flex h-10 min-w-[2.5rem] items-center justify-center rounded-control border border-line bg-surface px-3 text-sm font-medium text-fg-muted transition-all duration-calm ease-soft hover:border-brand/40 hover:bg-brand-soft hover:text-brand-soft-fg cursor-pointer';
export const paginateProps = {
  containerClassName: 'flex flex-wrap items-center justify-center gap-1.5 list-none p-0',
  pageClassName: '',
  pageLinkClassName: LINK,
  previousClassName: '',
  previousLinkClassName: LINK,
  nextClassName: '',
  nextLinkClassName: LINK,
  breakClassName: '',
  breakLinkClassName: LINK,
  activeLinkClassName: '!border-brand !bg-brand !text-fg-on-brand shadow-soft',
  disabledClassName: 'opacity-40 pointer-events-none',
};
