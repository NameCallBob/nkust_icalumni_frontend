import React from 'react';
import { cn } from './cn';

/** StatCard — 儀表板統計卡。props: label value icon accent(primary|secondary|accent|success|warning|error|info) className */
const ACCENT = {
  primary: 'bg-brand-soft text-brand-soft-fg',
  secondary: 'bg-brand-soft text-brand-soft-fg',
  accent: 'bg-notice-soft text-notice',
  info: 'bg-notice-soft text-notice',
  success: 'bg-ok-soft text-ok',
  warning: 'bg-warn-soft text-warn',
  error: 'bg-danger-soft text-danger',
};

export default function StatCard({ label, value, icon, accent = 'primary', className }) {
  return (
    <div className={cn('flex items-center gap-4 rounded-card border border-line bg-surface p-5 shadow-soft', className)}>
      {icon && (
        <span className={cn('inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-control', ACCENT[accent] ?? ACCENT.primary)}>
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <div className="text-2xl font-bold leading-tight text-fg">{value}</div>
        <div className="truncate text-sm text-fg-muted">{label}</div>
      </div>
    </div>
  );
}
