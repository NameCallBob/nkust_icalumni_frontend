import React from 'react';
import { cn } from './cn';

/**
 * 表單控制項家族：Input / Textarea / Select / Checkbox / Radio / Switch。
 * 全部 forwardRef + 轉發 ...rest（name/id/type/value/onChange/placeholder/aria-xxx/required…不被吞掉）。
 * props: invalid(紅框)；Input 另有 size(sm|md|lg)。
 */
const CONTROL =
  'w-full rounded-control border bg-surface text-fg placeholder:text-fg-subtle ' +
  'transition-all duration-calm ease-soft ' +
  'focus:outline-none focus:border-brand focus:shadow-focus ' +
  'disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-fg-subtle';
const SIZE = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-sm', lg: 'h-12 px-4 text-base' };
const state = (invalid) => (invalid ? 'border-danger focus:border-danger' : 'border-line hover:border-line-strong');

export const controlClass = ({ invalid, size = 'md' } = {}) => cn(CONTROL, SIZE[size] ?? SIZE.md, state(invalid));

export const Input = React.forwardRef(function Input({ invalid = false, size = 'md', className, ...rest }, ref) {
  return <input ref={ref} className={cn(controlClass({ invalid, size }), className)} {...rest} />;
});

export const Textarea = React.forwardRef(function Textarea({ invalid = false, className, ...rest }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(CONTROL, 'min-h-[7rem] px-4 py-3 text-sm leading-relaxed', state(invalid), className)}
      {...rest}
    />
  );
});

export const Select = React.forwardRef(function Select({ invalid = false, size = 'md', className, children, ...rest }, ref) {
  return (
    <select ref={ref} className={cn(controlClass({ invalid, size }), 'pr-9', className)} {...rest}>
      {children}
    </select>
  );
});

const TICK =
  'h-5 w-5 shrink-0 cursor-pointer border border-line-strong bg-surface text-brand accent-brand ' +
  'transition-all duration-calm ease-soft focus-visible:outline-none focus-visible:shadow-focus ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

export const Checkbox = React.forwardRef(function Checkbox({ className, ...rest }, ref) {
  return <input ref={ref} type="checkbox" className={cn(TICK, 'rounded-md', className)} {...rest} />;
});

export const Radio = React.forwardRef(function Radio({ className, ...rest }, ref) {
  return <input ref={ref} type="radio" className={cn(TICK, 'rounded-chip', className)} {...rest} />;
});

/** Switch — 外觀為開關的 checkbox；onChange/checked 照舊。 */
export const Switch = React.forwardRef(function Switch({ className, ...rest }, ref) {
  return (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        'relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-chip bg-line-strong',
        'transition-colors duration-calm ease-soft checked:bg-brand',
        'before:absolute before:left-0.5 before:top-0.5 before:h-5 before:w-5 before:rounded-chip before:bg-surface',
        'before:shadow-soft before:transition-transform before:duration-calm before:content-[""]',
        'checked:before:translate-x-5 focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50',
        className,
      )}
      {...rest}
    />
  );
});

export default Input;
