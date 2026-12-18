import React from 'react';
import { cn } from './cn';

/**
 * Skeleton 家族 — 載入中的版型佔位（與 components/common/skeleton 相同 export 與 props）。
 * 動畫 motion-safe:animate-pulse，尊重 prefers-reduced-motion。
 */
const BASE = 'bg-surface-sunken motion-safe:animate-pulse';

/** 基本方塊：className 控制寬高；rounded 為 Tailwind 圓角 class；style 僅供尺寸（寬/高/比例）。 */
export function Skeleton({ className, rounded = 'rounded-control', style }) {
  return <div aria-hidden="true" className={cn(BASE, rounded, className)} style={style} />;
}

export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn('h-3.5', i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full')} />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 48, className }) {
  return <Skeleton rounded="rounded-chip" className={cn('shrink-0', className)} style={{ width: size, height: size }} />;
}

export function SkeletonImage({ ratio = '16 / 9', className }) {
  return <Skeleton rounded="rounded-card" className={cn('w-full', className)} style={{ aspectRatio: ratio }} />;
}

export function SkeletonCard({ image = true, lines = 2, className }) {
  return (
    <div className={cn('rounded-card border border-line bg-surface p-4 shadow-soft', className)} aria-hidden="true">
      {image && <SkeletonImage className="mb-4" />}
      <Skeleton className="mb-3 h-5 w-3/4" />
      <SkeletonText lines={lines} />
    </div>
  );
}

export function SkeletonCards({ count = 6, image = true, lines = 2, className = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={className} role="status" aria-label="載入中" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} image={image} lines={lines} />
      ))}
    </div>
  );
}

export function SkeletonList({ count = 5, avatar = true, className }) {
  return (
    <div className={cn('space-y-3', className)} role="status" aria-label="載入中" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3">
          {avatar && <SkeletonAvatar size={44} />}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 6, cols = 5, className }) {
  return (
    <div
      className={cn('overflow-hidden rounded-card border border-line bg-surface shadow-soft', className)}
      role="status"
      aria-label="載入中"
      aria-busy="true"
    >
      <div className="flex gap-4 bg-surface-muted px-4 py-3">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-t border-line px-4 py-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={cn('h-4 flex-1', c === 0 && 'max-w-[30%]')} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonForm({ fields = 4, columns = 1, className }) {
  return (
    <div
      className={cn('grid gap-4', columns === 2 && 'sm:grid-cols-2', className)}
      role="status"
      aria-label="載入中"
      aria-busy="true"
    >
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonHeader({ className }) {
  return (
    <div className={cn('space-y-3', className)} aria-hidden="true">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

export function SkeletonPage({ variant = 'cards', className }) {
  return (
    <div className={cn('mx-auto w-full max-w-6xl space-y-6 px-4 py-8', className)} role="status" aria-label="載入中" aria-busy="true">
      <SkeletonHeader />
      {variant === 'table' && <SkeletonTable />}
      {variant === 'list' && <SkeletonList />}
      {variant === 'article' && (
        <>
          <SkeletonImage />
          <SkeletonText lines={8} />
        </>
      )}
      {variant === 'cards' && <SkeletonCards />}
    </div>
  );
}

export default Skeleton;
