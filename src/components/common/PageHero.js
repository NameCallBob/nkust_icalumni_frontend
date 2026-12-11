import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * PageHero — 內頁共用頁首（白底 + 淡藍光暈 + 細網格，藍色標題強調）。
 * 取代原本整片深藍漸層頁首。
 * props: { eyebrow, title, subtitle, align('left'|'center'), size('md'|'lg'), className, children }
 *   children：放在標題下方的內容（搜尋列、按鈕、統計等）
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  size = 'md',
  className = '',
  children,
}) {
  const reduce = useReducedMotion();
  const center = align === 'center';
  const pad = size === 'lg' ? 'py-16 sm:py-24' : 'py-12 sm:py-16';
  const item = (i) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <header className={`hero-light relative overflow-hidden border-b border-base-300/70 ${className}`}>
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-primary/15 blur-3xl animate-floaty"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-sky-200/70 blur-3xl animate-floaty [animation-delay:-3s]"
        aria-hidden="true"
      />
      <div className={`relative mx-auto max-w-6xl px-4 sm:px-6 ${pad} ${center ? 'text-center' : ''}`}>
        <motion.h1
          {...item(1)}
          className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-base-content"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p
            {...item(2)}
            className={`mt-4 text-base sm:text-lg text-base-content/65 leading-relaxed max-w-2xl ${
              center ? 'mx-auto' : ''
            }`}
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
