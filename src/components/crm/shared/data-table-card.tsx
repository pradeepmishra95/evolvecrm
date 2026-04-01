import * as React from 'react';
import { cn } from '@/lib/cn';

export function DataTableCard({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-[var(--shadow-soft)]',
        className
      )}
      {...props}
    />
  );
}

export default DataTableCard;
