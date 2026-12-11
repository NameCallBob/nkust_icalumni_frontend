import React from 'react';

/**
 * Skeleton 骨架動畫原子元件（全站統一）
 *
 * 用法：資料尚未回來（loading）時，渲染與真實內容版型一致的骨架，
 * 避免版面跳動；資料回來後切換為真實內容。
 *
 *   {loading ? <SkeletonCards count={6} /> : <RealList />}
 *
 * 動畫以 Tailwind animate-pulse 實作；尊重 prefers-reduced-motion。
 */
const BASE = 'bg-base-300/70 motion-safe:animate-pulse';

/** 基本方塊：以 className 控制寬高，如 "h-4 w-1/2" */
export function Skeleton({ className = '', rounded = 'rounded-md', style }) {
  return <div aria-hidden="true" className={`${BASE} ${rounded} ${className}`} style={style} />;
}

/** 多行文字；最後一行較短 */
export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={`h-3.5 ${i === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  );
}

/** 圓形頭像 */
export function SkeletonAvatar({ size = 48, className = '' }) {
  return <Skeleton rounded="rounded-full" className={`shrink-0 ${className}`} style={{ width: size, height: size }} />;
}

/** 圖片區塊（預設 16:9） */
export function SkeletonImage({ ratio = '16 / 9', className = '' }) {
  return <Skeleton rounded="rounded-xl" className={`w-full ${className}`} style={{ aspectRatio: ratio }} />;
}

/** 單張卡片：圖 + 標題 + 內文 */
export function SkeletonCard({ image = true, lines = 2, className = '' }) {
  return (
    <div className={`rounded-2xl border border-base-300/70 bg-base-100 p-4 shadow-sm ${className}`} aria-hidden="true">
      {image && <SkeletonImage className="mb-4" />}
      <Skeleton className="mb-3 h-5 w-3/4" />
      <SkeletonText lines={lines} />
    </div>
  );
}

/** 卡片格狀（列表頁、公司卡、活動卡） */
export function SkeletonCards({ count = 6, image = true, lines = 2, className = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={className} role="status" aria-label="載入中" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} image={image} lines={lines} />
      ))}
    </div>
  );
}

/** 列表（頭像 + 兩行字） */
export function SkeletonList({ count = 5, avatar = true, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`} role="status" aria-label="載入中" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-base-300/70 bg-base-100 p-3">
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

/** 資料表（桌機 table；手機以同樣列高呈現） */
export function SkeletonTable({ rows = 6, cols = 5, className = '' }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-base-300/70 bg-base-100 shadow-sm ${className}`}
      role="status"
      aria-label="載入中"
      aria-busy="true"
    >
      <div className="flex gap-4 bg-base-200/60 px-4 py-3">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-t border-base-200 px-4 py-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={`h-4 flex-1 ${c === 0 ? 'max-w-[30%]' : ''}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** 表單（Modal 內：label + input 堆疊） */
export function SkeletonForm({ fields = 4, columns = 1, className = '' }) {
  return (
    <div
      className={`grid gap-4 ${columns === 2 ? 'sm:grid-cols-2' : ''} ${className}`}
      role="status"
      aria-label="載入中"
      aria-busy="true"
    >
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-10 w-full" rounded="rounded-lg" />
        </div>
      ))}
    </div>
  );
}

/** 頁首（標題 + 副標），搭配頁面骨架使用 */
export function SkeletonHeader({ className = '' }) {
  return (
    <div className={`space-y-3 ${className}`} aria-hidden="true">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

/** 整頁骨架：頁首 + 工具列 + 內容 */
export function SkeletonPage({ variant = 'cards', className = '' }) {
  return (
    <div className={`mx-auto w-full max-w-6xl space-y-6 px-4 py-8 ${className}`} role="status" aria-label="載入中" aria-busy="true">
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
