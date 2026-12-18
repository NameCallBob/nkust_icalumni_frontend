import React from 'react';
import { cn } from './cn';

/** Divider — 分隔線；有 children 時為文字分隔。 */
export function Divider({ className, children }) {
  if (!children) return <hr className={cn('my-4 border-0 border-t border-line', className)} />;
  return (
    <div className={cn('my-4 flex items-center gap-3 text-xs text-fg-subtle', className)}>
      <span className="h-px flex-1 bg-line" />
      {children}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

/** Avatar — 圓形頭像容器；children 放 <img>/縮寫。size: sm|md|lg|xl */
const AV = { sm: 'h-8 w-8 text-xs', md: 'h-11 w-11 text-sm', lg: 'h-16 w-16 text-lg', xl: 'h-24 w-24 text-2xl' };
export function Avatar({ size = 'md', className, children, ...rest }) {
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-chip bg-brand-soft font-medium text-brand-soft-fg [&>img]:h-full [&>img]:w-full [&>img]:object-cover', AV[size] ?? AV.md, className)}
      {...rest}
    >
      {children}
    </span>
  );
}

/** Progress — 進度條。value / max；其餘 ...rest（aria-*）轉發。 */
export function Progress({ value = 0, max = 100, className, ...rest }) {
  const pct = Math.min(100, Math.max(0, (value / (max || 1)) * 100));
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-chip bg-surface-sunken', className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      {...rest}
    >
      <div className="h-full rounded-chip bg-brand transition-all duration-slow ease-soft" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Tooltip — 純 CSS hover 提示（取代 daisy tooltip/data-tip）。 */
export function Tooltip({ tip, className, children }) {
  return (
    <span className={cn('group relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-nav mb-2 -translate-x-1/2 whitespace-nowrap rounded-control bg-fg px-3 py-1.5 text-xs text-fg-on-brand opacity-0 shadow-lift transition-opacity duration-calm group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {tip}
      </span>
    </span>
  );
}

/** GradientText — 藍色漸層強調字（取代 text-gradient-blue）。 */
export function GradientText({ as: Tag = 'span', className, children, ...rest }) {
  return (
    <Tag className={cn('bg-brand-text bg-clip-text text-transparent', className)} {...rest}>
      {children}
    </Tag>
  );
}

/** Container — 置中內容寬度。width: narrow|default|wide|full */
const CW = { narrow: 'max-w-3xl', default: 'max-w-6xl', wide: 'max-w-7xl', full: 'max-w-none' };
export function Container({ as: Tag = 'div', width = 'default', className, children, ...rest }) {
  return (
    <Tag className={cn('mx-auto w-full px-4 sm:px-6', CW[width] ?? CW.default, className)} {...rest}>
      {children}
    </Tag>
  );
}

/** Prose — 富文字（Quill/文章 HTML）排版容器：標題、段落、連結、清單、圖片、引用、表格。 */
export function Prose({ as: Tag = 'div', className, children, ...rest }) {
  return (
    <Tag
      className={cn(
        'break-words text-base leading-relaxed text-fg-muted',
        '[&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-3xl [&_h1]:text-fg [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-2xl [&_h2]:text-fg [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:text-fg',
        '[&_p]:my-3 [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-strong',
        '[&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1',
        '[&_img]:my-4 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-card',
        '[&_blockquote]:my-4 [&_blockquote]:rounded-control [&_blockquote]:border-l-4 [&_blockquote]:border-brand/40 [&_blockquote]:bg-brand-soft/50 [&_blockquote]:px-4 [&_blockquote]:py-2',
        '[&_table]:my-4 [&_table]:w-full [&_td]:border [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-line [&_th]:bg-surface-muted [&_th]:px-3 [&_th]:py-2',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Splash — 全螢幕開場層（PageLoader 用）：白底；exiting 時向上淡出。children 為內容。 */
export function Splash({ exiting = false, className, children, ...rest }) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-toast flex flex-col items-center justify-center bg-surface transition-all duration-slow ease-soft',
        exiting && '-translate-y-6 opacity-0',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/** MenuPanel / MenuItem — 下拉選單面板與項目（取代 daisy dropdown-content / menu）。 */
export function MenuPanel({ as: Tag = 'ul', className, children, ...rest }) {
  return (
    <Tag className={cn('min-w-[10rem] rounded-card border border-line bg-surface p-2 shadow-lift', className)} {...rest}>
      {children}
    </Tag>
  );
}
export function MenuItem({ as: Tag = 'li', active = false, className, children, ...rest }) {
  return (
    <Tag
      className={cn(
        'flex cursor-pointer items-center gap-2 rounded-control px-3 py-2 text-sm transition-colors duration-fast',
        active ? 'bg-brand-soft text-brand-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
