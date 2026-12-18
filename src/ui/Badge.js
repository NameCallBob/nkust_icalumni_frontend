import React from 'react';
import { cn } from './cn';

/**
 * Badge — 狀態小標籤（淡藍 chip 風）。
 * props: variant(neutral|primary|secondary|success|warning|error|info|danger) soft(預設 true) size(sm|md)
 * 相容舊 common/ui/Badge（variant/soft）。soft=false 為實心。
 */
const SOFT = {
  neutral: 'bg-surface-sunken text-fg-muted',
  primary: 'bg-brand-soft text-brand-soft-fg',
  secondary: 'bg-brand-soft text-brand-soft-fg',
  success: 'bg-ok-soft text-ok',
  warning: 'bg-warn-soft text-warn',
  error: 'bg-danger-soft text-danger',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-notice-soft text-notice',
};
const SOLID = {
  neutral: 'bg-fg text-fg-on-brand',
  primary: 'bg-brand text-fg-on-brand',
  secondary: 'bg-brand-strong text-fg-on-brand',
  success: 'bg-ok text-fg-on-brand',
  warning: 'bg-warn text-fg-on-brand',
  error: 'bg-danger text-fg-on-brand',
  danger: 'bg-danger text-fg-on-brand',
  info: 'bg-notice text-fg-on-brand',
};
const SIZE = { sm: 'px-2 py-0.5 text-xs', md: 'px-3 py-1 text-xs', lg: 'px-3.5 py-1.5 text-sm' };

const Badge = React.forwardRef(function Badge(
  { variant = 'neutral', soft = true, size = 'md', className, children, ...rest },
  ref,
) {
  const map = soft ? SOFT : SOLID;
  return (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1 rounded-chip font-medium leading-none',
        SIZE[size] ?? SIZE.md,
        map[variant] ?? map.neutral,
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
});

export default Badge;
