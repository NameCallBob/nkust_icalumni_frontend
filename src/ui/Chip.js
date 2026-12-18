import React from 'react';
import { cn } from './cn';

/**
 * Chip — 可點選的淡藍膠囊（篩選 / 分類 / 標籤）。渲染為 <button>（as 可換）。
 * props: active(選取中), as；其餘（onClick/type/aria-pressed/…）原樣轉發。
 */
const Chip = React.forwardRef(function Chip({ active = false, as: Tag = 'button', className, children, type, ...rest }, ref) {
  return (
    <Tag
      ref={ref}
      {...(Tag === 'button' ? { type: type ?? 'button' } : { type })}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-chip border px-4 py-1.5 text-sm font-medium',
        'transition-all duration-calm ease-soft focus-visible:outline-none focus-visible:shadow-focus',
        active
          ? 'border-brand bg-brand text-fg-on-brand shadow-soft'
          : 'border-line bg-brand-soft/60 text-brand-soft-fg hover:bg-brand-soft hover:border-brand/30',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
});

export default Chip;
