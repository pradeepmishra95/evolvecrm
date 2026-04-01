import { cn } from '@/lib/cn';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

const badgeVariants: Record<BadgeVariant, string> = {
  default: 'bg-[rgba(212,175,55,0.14)] text-[var(--primary)] border-[rgba(212,175,55,0.25)]',
  success: 'bg-[rgba(34,197,94,0.14)] text-[var(--success)] border-[rgba(34,197,94,0.25)]',
  warning: 'bg-[rgba(245,158,11,0.14)] text-[var(--warning)] border-[rgba(245,158,11,0.25)]',
  danger: 'bg-[rgba(239,68,68,0.14)] text-[var(--danger)] border-[rgba(239,68,68,0.25)]',
  info: 'bg-[rgba(59,130,246,0.14)] text-[#60A5FA] border-[rgba(59,130,246,0.25)]',
  neutral: 'bg-white/5 text-[var(--text)] border-[var(--border)]',
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium',
        badgeVariants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export default Badge;
