import * as React from 'react';
import { cn } from '@/lib/cn';

export function FilterBar({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[var(--shadow-soft)]',
        className
      )}
      {...props}
    />
  );
}

export default FilterBar;
