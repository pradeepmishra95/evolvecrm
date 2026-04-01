import * as React from 'react';
import { cn } from '@/lib/cn';

interface DialogProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  title,
  children,
  className,
}) => {
  if (!open) return null;

  return (
    <div className={cn('fixed inset-0 z-50 flex items-center justify-center p-4')}>
      <div
        className={cn(
          'absolute inset-0 bg-black/50 backdrop-blur-sm',
          'transition-opacity'
        )}
        onClick={() => onOpenChange?.(false)}
      />

      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative z-10 w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 text-[var(--text)] shadow-[var(--shadow-soft)]',
          className
        )}
      >
        <div className="flex items-start justify-between">
          {title ? <h3 className="text-lg font-semibold">{title}</h3> : null}
          <button
            aria-label="Close"
            className="ml-4 rounded-md px-2 py-1 text-sm hover:bg-white/5"
            onClick={() => onOpenChange?.(false)}
          >
            ✕
          </button>
        </div>

        <div className="mt-4 max-h-[calc(100vh-9rem)] overflow-y-auto pr-1">{children}</div>
      </div>
    </div>
  );
};

export default Dialog;
