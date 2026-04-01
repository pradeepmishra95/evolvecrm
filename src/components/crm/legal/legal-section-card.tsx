import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LegalSectionCardProps {
  title: string;
  description?: string;
  points?: string[];
}

export function LegalSectionCard({
  title,
  description,
  points,
}: LegalSectionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? (
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
        ) : null}
      </CardHeader>

      {points?.length ? (
        <CardContent className="space-y-3 pt-0">
          {points.map((point) => (
            <div
              key={point}
              className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4 text-sm leading-6 text-[var(--muted)]"
            >
              {point}
            </div>
          ))}
        </CardContent>
      ) : null}
    </Card>
  );
}

export default LegalSectionCard;
