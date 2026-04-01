'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { formatDaysRemaining } from '@/lib/renewal';
import { formatCurrency } from '@/lib/utils';
import { useRenewalStore } from '@/store/use-renewal-store';

export function UpcomingRenewalsPanel() {
  const renewals = useRenewalStore((state) => state.renewals);
  const hasFetched = useRenewalStore((state) => state.hasFetched);
  const dataSource = useRenewalStore((state) => state.dataSource);
  const upcomingRenewals = analyticsService.getDashboardUpcomingRenewals({
    renewals,
    renewalsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Renewals</CardTitle>
        <CardDescription>
          Members who need follow-up before the next renewal window closes.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {upcomingRenewals.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4 text-sm text-[var(--muted)]">
            No renewal records are currently due for follow-up.
          </div>
        ) : null}
        {upcomingRenewals.map((renewal) => {
          return (
            <div
              key={renewal.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-white/[0.02] p-4"
            >
              <div>
                <p className="text-sm font-medium">{renewal.memberName}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {renewal.currentPlan} • {formatCurrency(renewal.amount)}
                </p>
              </div>

              <Badge
                variant={
                  renewal.daysRemaining <= 0
                    ? 'danger'
                    : renewal.daysRemaining <= 5
                      ? 'warning'
                      : 'info'
                }
              >
                {formatDaysRemaining(renewal.daysRemaining)}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default UpcomingRenewalsPanel;
