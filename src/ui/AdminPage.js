import React from 'react';
import { cn } from './cn';
import PageHeader from './PageHeader';

/** AdminPage — 後台頁面外殼：白底 + 置中容器 + PageHeader。props: title subtitle icon actions width(default|wide|narrow) className */
const MAXW = { default: 'max-w-7xl', wide: 'max-w-screen-2xl', narrow: 'max-w-4xl' };

export default function AdminPage({ title, subtitle, actions, width = 'default', className, children }) {
  return (
    <div className="min-h-[60vh] bg-surface">
      <div className={cn('mx-auto w-full px-4 py-6 sm:px-6 lg:px-8', MAXW[width] ?? MAXW.default, className)}>
        {title && <PageHeader title={title} subtitle={subtitle} actions={actions} />}
        {children}
      </div>
    </div>
  );
}
