import React from 'react';
import { cn } from './cn';

/** Spinner — 純 CSS 圓環。size: sm|md|lg；center: 置中佔位（可帶 label）。 */
const SIZE = { sm: 'h-4 w-4 border-2', md: 'h-6 w-6 border-2', lg: 'h-9 w-9 border-[3px]' };

export default function Spinner({ size = 'md', center = false, label, className }) {
  const ring = (
    <span
      className={cn(
        'inline-block animate-spin rounded-chip border-current border-t-transparent text-brand',
        SIZE[size] || SIZE.md,
        className,
      )}
      role="status"
      aria-label={label || '載入中'}
    />
  );
  if (!center) return ring;
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6">
      {ring}
      {label && <span className="text-sm text-fg-muted">{label}</span>}
    </div>
  );
}
