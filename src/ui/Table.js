import React from 'react';
import { cn } from './cn';

/**
 * Table — 取代 DaisyUI <table className="table ...">。
 * <TableWrap><Table zebra hover compact><thead>…</thead><tbody>…</tbody></Table></TableWrap>
 * th/td 的外觀由本元件的後代選擇器統一提供；tr/td/th 仍可寫原生元素與其 props。
 * Table props: zebra hover compact；TableWrap：橫向捲動 + 圓角卡片外框。
 */
export function TableWrap({ className, children, ...rest }) {
  return (
    <div className={cn('overflow-x-auto rounded-card border border-line bg-surface shadow-soft', className)} {...rest}>
      {children}
    </div>
  );
}

export const Table = React.forwardRef(function Table({ zebra = false, hover = true, compact = false, className, children, ...rest }, ref) {
  return (
    <table
      ref={ref}
      className={cn(
        'w-full border-collapse text-left text-sm text-fg',
        '[&_thead_tr]:bg-surface-muted [&_th]:whitespace-nowrap [&_th]:font-medium [&_th]:text-fg-muted',
        compact ? '[&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2' : '[&_td]:px-4 [&_td]:py-3.5 [&_th]:px-4 [&_th]:py-3',
        '[&_tbody_tr]:border-t [&_tbody_tr]:border-line',
        hover && '[&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-surface-muted',
        zebra && '[&_tbody_tr:nth-child(even)]:bg-surface-muted/60',
        className,
      )}
      {...rest}
    >
      {children}
    </table>
  );
});

export default Table;
