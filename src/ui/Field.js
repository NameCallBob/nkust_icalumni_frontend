import React from 'react';
import { cn } from './cn';
import { Input, Textarea, Select } from './Input';

/**
 * FormField — 純版面包裝：label（含必填星號）+ children（任何控制項）+ 錯誤/說明。
 * <FormField label="姓名" required error={err}><Input name="name" .../></FormField>
 */
export function FormField({ label, required = false, error, help, className, children, ...rest }) {
  return (
    <div className={cn('mb-4 flex w-full flex-col gap-1.5', className)} {...rest}>
      {label && (
        <label className="text-sm font-medium text-fg">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <span className="text-xs text-danger">{error}</span>
      ) : help ? (
        <span className="text-xs text-fg-subtle">{help}</span>
      ) : null}
    </div>
  );
}

/**
 * Field — 相容舊 common/ui/Field 的一體式欄位。
 * props: as('input'|'textarea'|'select') label required error help className(套在控制項) children(option)
 * 其餘 ...rest 原樣轉發給 input/textarea/select；ref 指向控制項。
 */
const Field = React.forwardRef(function Field(
  { as = 'input', label, required = false, error, help, className, children, ...rest },
  ref,
) {
  const invalid = Boolean(error);
  let control;
  if (as === 'textarea') control = <Textarea ref={ref} invalid={invalid} className={className} {...rest} />;
  else if (as === 'select')
    control = (
      <Select ref={ref} invalid={invalid} className={className} {...rest}>
        {children}
      </Select>
    );
  else control = <Input ref={ref} invalid={invalid} className={className} {...rest} />;
  return (
    <FormField label={label} required={required} error={error} help={help}>
      {control}
    </FormField>
  );
});

export default Field;
