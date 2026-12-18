import React from 'react';
import { cn } from './cn';
import Reveal from '../components/common/Reveal';

/**
 * Section — 前台內容區塊：置中容器 + 區塊標題（標題 + 藍色短線）。
 * props: title subtitle eyebrow center width(narrow|default|wide|full) tone(plain|muted) className children
 */
const WIDTH = { narrow: 'max-w-3xl', default: 'max-w-6xl', wide: 'max-w-7xl', full: 'max-w-none' };

export function SectionTitle({ title, subtitle, eyebrow, center = false }) {
  return (
    <Reveal className={cn('mb-8', center && 'text-center')}>
      {eyebrow && <p className="mb-2 text-sm font-medium tracking-wide text-brand">{eyebrow}</p>}
      <h2 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h2>
      <div className={cn('mt-3 h-1 w-12 rounded-chip bg-brand', center && 'mx-auto')} />
      {subtitle && <p className={cn('mt-4 max-w-2xl text-fg-muted', center && 'mx-auto')}>{subtitle}</p>}
    </Reveal>
  );
}

const Section = React.forwardRef(function Section(
  { title, subtitle, eyebrow, center = false, width = 'default', tone = 'plain', className, children, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      className={cn('px-4 py-10 sm:px-6 sm:py-14', tone === 'muted' ? 'bg-surface-muted' : 'bg-surface', className)}
      {...rest}
    >
      <div className={cn('mx-auto', WIDTH[width] ?? WIDTH.default)}>
        {title && <SectionTitle title={title} subtitle={subtitle} eyebrow={eyebrow} center={center} />}
        {children}
      </div>
    </section>
  );
});

export default Section;
