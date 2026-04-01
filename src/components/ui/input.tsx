import * as React from 'react';
import { cn } from '@/lib/cn';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          'flex h-10 w-full rounded-xl border border-[var(--border)] bg-white/5 px-3 py-2 text-sm text-[var(--text)] outline-none transition',
          'placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[rgba(212,175,55,0.18)]',
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';

export type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export const Label = ({ className, children, ...props }: LabelProps) => {
  return (
    <label className={cn('block text-sm font-medium text-[var(--muted)]', className)} {...props}>
      {children}
    </label>
  );
};

Label.displayName = 'Label';

export default Input;
