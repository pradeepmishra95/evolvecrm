import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number;
  change: string;
  type?: 'currency' | 'number' | 'percentage';
}

export function StatCard({
  title,
  value,
  change,
  type = 'number',
}: StatCardProps) {
  const displayValue =
    type === 'currency'
      ? formatCurrency(value)
      : type === 'percentage'
        ? `${value}%`
        : value.toLocaleString('en-IN');

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-[var(--muted)]">{title}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">
              {displayValue}
            </h3>
          </div>
          <Badge variant="default">{change}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
