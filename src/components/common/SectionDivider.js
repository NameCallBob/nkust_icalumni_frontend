import React from 'react';
import { cn } from 'ui';

// 尺寸：外距 / 標題 / 副標 / 圖示。字級依原斷點（≤768 / ≤480）以 min-[] 由小到大堆疊。
const SIZE = {
  small: {
    root: 'my-8 min-[481px]:my-12 min-[769px]:my-8',
    title: 'text-[1.2rem] min-[481px]:text-[1.3rem] min-[769px]:text-[1.5rem]',
    subtitle: 'text-base',
    icon: 'text-[1.2rem]',
  },
  medium: {
    root: 'my-8 min-[481px]:my-12',
    title: 'text-[1.4rem] min-[481px]:text-[1.6rem] min-[769px]:text-[2rem]',
    subtitle: 'text-[0.9rem] min-[481px]:text-base min-[769px]:text-[1.1rem]',
    icon: 'text-[1.1rem] min-[481px]:text-[1.3rem] min-[769px]:text-[1.5rem]',
  },
  large: {
    root: 'my-8 min-[481px]:my-12 min-[769px]:my-20',
    title: 'text-[1.8rem] min-[481px]:text-[2rem] min-[769px]:text-[2.5rem]',
    subtitle: 'text-[1.1rem] min-[769px]:text-[1.3rem]',
    icon: 'text-[2rem]',
  },
};

// 樣式：分隔線 / 標題 / 圖示 / 裝飾符號（柔和圓潤：全部走品牌藍與中性線色）
const VARIANT = {
  default: { line: 'h-0.5 via-line-strong', title: 'text-fg', icon: '', deco: 'text-line-strong' },
  outstanding: { line: 'h-[3px] via-brand/60', title: 'bg-brand-text bg-clip-text text-transparent', icon: 'text-brand', deco: 'text-brand/40' },
  elegant: { line: 'h-0.5 via-brand/40', title: 'text-brand-strong', icon: 'text-brand', deco: 'text-brand/40' },
  modern: { line: 'h-[3px] rounded-chip via-brand', title: 'font-extrabold text-brand-strong', icon: 'text-brand', deco: 'text-brand/50' },
};

const SectionDivider = ({
  title,
  subtitle,
  icon,
  variant = 'default',
  size = 'medium',
  className = ''
}) => {
  const v = VARIANT[variant] || VARIANT.default;
  const sz = SIZE[size] || SIZE.medium;
  const titleClass = cn('m-0 font-bold leading-[1.2] tracking-[-0.5px]', sz.title, v.title);

  return (
    <div className={cn('relative overflow-hidden text-center', sz.root, className)}>
      <div className={cn('absolute inset-x-0 top-1/2 z-[1] bg-gradient-to-r from-transparent to-transparent', v.line)}></div>
      <div className="relative z-[2] inline-block bg-surface px-4 min-[769px]:px-8">
        {icon && <span className={cn('mr-2 inline-block align-middle min-[769px]:mr-3', sz.icon, v.icon)}>{icon}</span>}
        {title && <h2 className={titleClass}>{title}</h2>}
        {subtitle && <p className={cn('mb-0 mt-2 font-normal text-fg-muted', sz.subtitle)}>{subtitle}</p>}
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 w-full -translate-x-1/2 -translate-y-1/2">
        <span className={cn('absolute left-[20%] text-[1.2rem] opacity-60 motion-safe:animate-floaty', v.deco)}>✦</span>
        <span className={cn('absolute left-1/2 text-[1.2rem] opacity-60 motion-safe:animate-floaty', v.deco)}>◆</span>
        <span className={cn('absolute right-[20%] text-[1.2rem] opacity-60 motion-safe:animate-floaty', v.deco)}>✦</span>
      </div>
    </div>
  );
};

export default SectionDivider;
