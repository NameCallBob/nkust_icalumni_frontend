import React from 'react';
import { cn } from './cn';

/** Alert — 提示框（取代 daisy alert-*）。props: variant(info|success|warning|error) icon className。不自動加 role。 */
const TONE = {
  info: 'bg-notice-soft text-notice border-notice/20',
  success: 'bg-ok-soft text-ok border-ok/20',
  warning: 'bg-warn-soft text-warn border-warn/20',
  error: 'bg-danger-soft text-danger border-danger/20',
};

const Alert = React.forwardRef(function Alert({ variant = 'info', icon, className, children, ...rest }, ref) {
  return (
    <div ref={ref} className={cn('flex items-start gap-3 rounded-card border px-4 py-3 text-sm', TONE[variant] ?? TONE.info, className)} {...rest}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
});

export default Alert;
