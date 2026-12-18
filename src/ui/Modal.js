import React, { useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from './cn';

/**
 * Modal — 柔和圓潤對話框（取代 AppModal 的外觀；props 與 AppModal 完全相同，可無縫替換）。
 * props: show onHide title icon size(sm|md|lg|xl) variant(admin|showcase，外觀已統一，保留相容)
 *        footer steps currentStep closeOnBackdrop hideClose children
 * 行為（ESC 關閉、鎖背景捲動、點遮罩關閉）與 AppModal 一致。
 */
const SIZE = { sm: 'max-w-[420px]', md: 'max-w-[640px]', lg: 'max-w-[880px]', xl: 'max-w-[1080px]' };

export default function Modal({
  show,
  onHide,
  title,
  icon,
  size = 'md',
  footer,
  steps,
  currentStep = 0,
  closeOnBackdrop = true,
  hideClose = false,
  children,
}) {
  const onKey = useCallback(
    (e) => {
      if (e.key === 'Escape' && show) onHide?.();
    },
    [show, onHide],
  );

  useEffect(() => {
    if (!show) return undefined;
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [show, onKey]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-modal flex items-center justify-center bg-[var(--backdrop)] p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (closeOnBackdrop && e.target === e.currentTarget) onHide?.();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={typeof title === 'string' ? title : 'dialog'}
        >
          <motion.div
            className={cn(
              'relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-modal border border-line bg-surface shadow-pop',
              SIZE[size] || SIZE.md,
            )}
            initial={{ y: 16, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 12, scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
          >
            {(title || !hideClose) && (
              <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  {icon && (
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-brand-soft text-brand-soft-fg">
                      {icon}
                    </span>
                  )}
                  <h3 className="truncate text-lg font-semibold text-fg">{title}</h3>
                </div>
                {!hideClose && (
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-fg-subtle transition-colors duration-fast hover:bg-surface-sunken hover:text-fg focus-visible:outline-none focus-visible:shadow-focus"
                    aria-label="關閉"
                    onClick={onHide}
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            )}

            {Array.isArray(steps) && steps.length > 0 && (
              <div className="flex items-center gap-1 border-b border-line bg-surface-muted px-6 py-3">
                {steps.map((label, i) => {
                  const done = i < currentStep;
                  const active = i === currentStep;
                  return (
                    <div key={label} className="flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-chip text-xs font-semibold',
                          active && 'bg-brand text-fg-on-brand',
                          done && 'bg-brand-soft text-brand-soft-fg',
                          !active && !done && 'bg-surface-sunken text-fg-subtle',
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className={cn('truncate text-sm', active ? 'font-medium text-fg' : 'text-fg-subtle')}>{label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

            {footer && (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface-muted px-6 py-4">
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 區塊：標題 + 內容 */
export function ModalSection({ title, icon, description, className, children }) {
  return (
    <section className={cn('mb-6 last:mb-0', className)}>
      {title && (
        <div className="mb-3 flex items-center gap-2 border-b border-line pb-2">
          {icon && <span className="text-brand">{icon}</span>}
          <h3 className="font-semibold text-fg">{title}</h3>
          {description && <span className="ml-1 text-xs font-normal text-fg-subtle">{description}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

/** 欄位格線：手機單欄、桌機可雙欄 */
export function ModalGrid({ cols = 2, className, children }) {
  return (
    <div className={cn('grid gap-x-5', cols === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2', className)}>
      {children}
    </div>
  );
}

/** 詳情列：圖示 + 標籤 + 值 */
export function InfoItem({ icon, label, className, children }) {
  return (
    <div className={cn('flex items-start gap-2 py-1.5 text-sm', className)}>
      {icon && <span className="mt-0.5 shrink-0 text-fg-subtle">{icon}</span>}
      <span className="min-w-0 break-words">
        {label && <span className="font-medium text-fg-muted">{label}：</span>}
        <span className="text-fg">{children}</span>
      </span>
    </div>
  );
}

/** 底部動作容器（直接傳給 footer） */
export function ModalActions({ children }) {
  return <>{children}</>;
}
