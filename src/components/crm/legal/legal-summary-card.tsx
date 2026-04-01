import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LegalSummaryCardProps {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  badgeLabel?: string;
}

export function LegalSummaryCard({
  eyebrow,
  title,
  description,
  highlights,
  badgeLabel,
}: LegalSummaryCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[var(--border)] bg-[linear-gradient(135deg,rgba(212,175,55,0.12),rgba(212,175,55,0.03))] pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--primary)]">
              {eyebrow}
            </p>
            <CardTitle className="mt-3 text-xl">{title}</CardTitle>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--muted)]">
              {description}
            </p>
          </div>

          {badgeLabel ? <Badge variant="default">{badgeLabel}</Badge> : null}
        </div>
      </CardHeader>

      <CardContent className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-4">
        {highlights.map((highlight) => (
          <div
            key={highlight}
            className="rounded-2xl border border-[var(--border)] bg-white/[0.03] p-4 text-sm text-[var(--text)]"
          >
            {highlight}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default LegalSummaryCard;
