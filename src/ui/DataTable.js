import React from 'react';
import { cn } from './cn';
import EmptyState from './EmptyState';
import { SkeletonTable } from './Skeleton';
import { TableWrap, Table } from './Table';

/**
 * DataTable — 響應式資料表：桌機 table，手機自動轉卡片堆疊（API 與舊 common/ui/DataTable 相同）。
 * props: columns[{key,header,render?(row,i),className?,hideOnMobile?}] data rowKey(row,i) loading empty onRowClick(row) className
 */
export default function DataTable({ columns = [], data = [], rowKey, loading = false, empty, onRowClick, className }) {
  if (loading) return <SkeletonTable cols={Math.max(columns.length, 1)} />;
  if (!data || data.length === 0) return empty || <EmptyState />;
  const keyOf = (row, i) => (rowKey ? rowKey(row, i) : row.id ?? i);

  return (
    <div className={className}>
      <TableWrap className="hidden md:block">
        <Table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={c.className}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={keyOf(row, i)}
                className={onRowClick ? 'cursor-pointer' : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((c) => (
                  <td key={c.key} className={c.className}>
                    {c.render ? c.render(row, i) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>

      <div className="w-full max-w-full space-y-3 overflow-hidden md:hidden">
        {data.map((row, i) => (
          <div
            key={keyOf(row, i)}
            className={cn(
              'w-full max-w-full overflow-hidden rounded-card border border-line bg-surface p-4 shadow-soft',
              onRowClick && 'active:bg-surface-muted',
            )}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
          >
            {columns.filter((c) => !c.hideOnMobile).map((c) => (
              <div key={c.key} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 border-b border-line py-2 last:border-0">
                <span className="shrink-0 text-xs font-medium text-fg-subtle">{c.header}</span>
                <span className="min-w-0 break-words text-right text-sm text-fg [&_*]:break-words">
                  {c.render ? c.render(row, i) : row[c.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
