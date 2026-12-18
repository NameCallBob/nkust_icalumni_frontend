import React from 'react';
import { cn } from './cn';

/** Tabs / Tab — 膠囊式分頁籤（取代 daisy tabs/tab/tab-active）。<Tabs><Tab active onClick>…</Tab></Tabs>；Tab 預設 <button>，as 可換。 */
export function Tabs({ className, children, ...rest }) {
  return (
    <div className={cn('inline-flex flex-wrap items-center gap-1 rounded-card bg-surface-sunken p-1', className)} {...rest}>
      {children}
    </div>
  );
}

export const Tab = React.forwardRef(function Tab({ active = false, as: Tag = 'button', type, className, children, ...rest }, ref) {
  return (
    <Tag
      ref={ref}
      {...(Tag === 'button' ? { type: type ?? 'button' } : { type })}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-control px-4 py-2 text-sm font-medium transition-all duration-calm ease-soft',
        'focus-visible:outline-none focus-visible:shadow-focus',
        active ? 'bg-surface text-brand shadow-soft' : 'text-fg-muted hover:text-fg',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
});
