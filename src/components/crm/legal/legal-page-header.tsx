import { Badge } from '@/components/ui/badge';

interface LegalPageHeaderProps {
  title: string;
  subtitle: string;
  badge?: string;
}

export function LegalPageHeader({
  title,
  subtitle,
  badge,
}: LegalPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">{subtitle}</p>
      </div>

      {badge ? <Badge variant="neutral">{badge}</Badge> : null}
    </div>
  );
}

export default LegalPageHeader;
