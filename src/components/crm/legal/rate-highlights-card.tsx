import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RatingStars } from '@/components/crm/legal/rating-stars';

const highlights = [
  'Staff consistently rates the dark CRM interface as easy to scan during peak desk hours.',
  'Finance and member management surfaces are most often praised for clarity and operational depth.',
  'Feature requests most commonly focus on faster workflows, richer automation, and smoother mobile usage.',
];

export function RateHighlightsCard() {
  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Rating Highlights</CardTitle>
          <Badge variant="success">4.8 average</Badge>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.03] p-4">
          <div>
            <p className="text-sm text-[var(--muted)]">Recent product sentiment</p>
            <p className="mt-1 text-lg font-semibold">Strong usability and premium feel</p>
          </div>
          <div className="text-right">
            <RatingStars value={5} size="sm" />
            <p className="mt-2 text-xs text-[var(--muted)]">Based on internal CRM feedback</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {highlights.map((highlight) => (
          <div
            key={highlight}
            className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4 text-sm leading-6 text-[var(--muted)]"
          >
            {highlight}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default RateHighlightsCard;
