import React from 'react';
import { cn, variants } from './cn';
import Spinner from './Spinner';

/**
 * Button — 全站唯一按鈕。
 * props: variant(primary|secondary|soft|outline|ghost|danger|success|link) size(sm|md|lg)
 *        block loading iconOnly shine(光澤掃過，取代 btn-shine) as；其餘（type/disabled/onClick/ref/aria-xxx/…）原樣轉發。
 * 相容舊 common/ui：variant accent→secondary、error→danger、warning→soft 由 ALIAS 吸收。
 */
const ALIAS = { accent: 'secondary', error: 'danger', warning: 'soft', neutral: 'soft' };

export const buttonClass = variants({
  base:
    'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium ' +
    'rounded-control transition-all duration-calm ease-soft ' +
    'focus-visible:outline-none focus-visible:shadow-focus ' +
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  variants: {
    variant: {
      primary: 'bg-brand text-fg-on-brand shadow-soft hover:bg-brand-strong hover:shadow-lift',
      secondary: 'bg-brand-soft text-brand-soft-fg hover:bg-brand/20',
      soft: 'bg-surface-muted text-fg-muted border border-line hover:bg-surface-sunken hover:text-fg',
      outline: 'bg-surface text-brand border border-brand/40 hover:bg-brand-soft hover:border-brand',
      ghost: 'bg-transparent text-fg-muted hover:bg-surface-muted hover:text-fg',
      danger: 'bg-danger text-fg-on-brand shadow-soft hover:opacity-90',
      success: 'bg-ok text-fg-on-brand shadow-soft hover:opacity-90',
      link: 'bg-transparent text-brand underline-offset-4 hover:underline rounded-none px-0 h-auto min-h-0',
    },
    size: {
      sm: 'h-9 px-3.5 text-sm',
      md: 'h-11 px-5 text-sm',
      lg: 'h-12 px-7 text-base',
    },
  },
  defaults: { variant: 'primary', size: 'md' },
});

const ICON_SIZE = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-12 w-12' };

const Button = React.forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    block = false,
    loading = false,
    iconOnly = false,
    shine = false,
    as: Tag = 'button',
    type,
    disabled,
    className,
    children,
    ...rest
  },
  ref,
) {
  const v = ALIAS[variant] || variant;
  const isButton = Tag === 'button';
  return (
    <Tag
      ref={ref}
      {...(isButton ? { type: type ?? 'button', disabled: disabled || loading } : { type, disabled })}
      className={cn(
        buttonClass({ variant: v, size }),
        block && 'w-full',
        iconOnly && cn('!px-0', ICON_SIZE[size]),
        shine && 'overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:-translate-x-[120%] after:bg-shine after:transition-transform after:duration-700 hover:after:translate-x-[120%]',
        className,
      )}
      {...rest}
    >
      {loading && <Spinner size="sm" className="text-current" />}
      {children}
    </Tag>
  );
});

export default Button;
