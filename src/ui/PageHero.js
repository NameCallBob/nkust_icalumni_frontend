import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from './cn';

/**
 * PageHero — 內頁頁首：白底 + 淡藍光暈 + 細網格（取代 .hero-light/.hero-grid）。
 * props: eyebrow title subtitle align(left|center) size(md|lg) className children
 */
export default function PageHero({ eyebrow, title, subtitle, align = 'center', size = 'md', className, children }) {
  const reduce = useReducedMotion();
  const center = align === 'center';
  const item = (i) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <header className={cn('relative overflow-hidden border-b border-line bg-hero', className)}>
      <div
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_50%_0%,#000_20%,transparent_75%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-chip bg-brand/10 blur-3xl animate-floaty"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-chip bg-brand-soft blur-3xl animate-floaty [animation-delay:-3s]"
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative mx-auto max-w-6xl px-4 sm:px-6',
          size === 'lg' ? 'py-16 sm:py-24' : 'py-12 sm:py-16',
          center && 'text-center',
        )}
      >
        {eyebrow && <motion.p {...item(0)} className="mb-3 text-sm font-medium tracking-wide text-brand">{eyebrow}</motion.p>}
        <motion.h1 {...item(1)} className="text-3xl font-bold tracking-tight text-fg sm:text-4xl lg:text-5xl">
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            {...item(2)}
            className={cn('mt-4 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg', center && 'mx-auto')}
          >
            {subtitle}
          </motion.p>
        )}
        {children && (
          <motion.div {...item(3)} className="mt-8">
            {children}
          </motion.div>
        )}
      </div>
    </header>
  );
}
