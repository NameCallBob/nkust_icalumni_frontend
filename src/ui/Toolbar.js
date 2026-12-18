import React from 'react';
import { cn } from './cn';

/** Toolbar — 列表上方的搜尋/篩選/操作列（手機堆疊）。props: left right className */
export default function Toolbar({ left, right, className }) {
  return (
    <div className={cn('mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{left}</div>
      {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
    </div>
  );
}
