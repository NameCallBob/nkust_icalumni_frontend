import React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from './cn';

/** EmptyState — 無資料佔位。props: icon title description action className */
export default function EmptyState({ icon, title = '目前沒有資料', description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-4 py-14 text-center', className)}>
      <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-card bg-brand-soft text-brand-soft-fg">
        {icon || <Inbox className="h-8 w-8" />}
      </span>
      <p className="font-medium text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-fg-subtle">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
