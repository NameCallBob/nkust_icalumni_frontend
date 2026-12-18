import React from 'react';
import { cn } from './cn';

/**
 * Card — 圓潤白卡：細藍灰邊 + 柔影。
 * props: as, padding(none|sm|md|lg), tone(plain|muted|soft), hover(微浮起), interactive(同 hover + cursor)。
 * 子區塊：CardHeader / CardBody / CardFooter（可選）。
 */
const PAD = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' };
const TONE = {
  plain: 'bg-surface border border-line shadow-soft',
  muted: 'bg-surface-muted border border-line',
  soft: 'bg-brand-soft border border-brand/10',
};

const Card = React.forwardRef(function Card(
  { as: Tag = 'div', padding = 'md', tone = 'plain', hover = false, interactive = false, className, children, ...rest },
  ref,
) {
  const lift = hover || interactive;
  return (
    <Tag
      ref={ref}
      className={cn(
        'rounded-card transition-all duration-calm ease-soft',
        TONE[tone] ?? TONE.plain,
        PAD[padding] ?? PAD.md,
        lift && 'hover:-translate-y-1 hover:shadow-lift hover:border-brand/30',
        interactive && 'cursor-pointer',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
});

export function CardHeader({ className, children, ...rest }) {
  return (
    <div className={cn('mb-4 flex items-center justify-between gap-3', className)} {...rest}>
      {children}
    </div>
  );
}
export function CardBody({ className, children, ...rest }) {
  return (
    <div className={cn('text-fg-muted', className)} {...rest}>
      {children}
    </div>
  );
}
export function CardFooter({ className, children, ...rest }) {
  return (
    <div className={cn('mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4', className)} {...rest}>
      {children}
    </div>
  );
}

export default Card;
