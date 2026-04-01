'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useActivityLogStore } from '@/store/use-activity-log-store';

function getToneVariant(tone: string) {
  switch (tone) {
    case 'success':
      return 'success';
    case 'warning':
      return 'warning';
    case 'info':
      return 'info';
    default:
      return 'neutral';
  }
}

export function ActivityFeed() {
  const activityLogs = useActivityLogStore((state) => state.activityLogs);
  const hasFetched = useActivityLogStore((state) => state.hasFetched);
  const dataSource = useActivityLogStore((state) => state.dataSource);
  const activityFeed = analyticsService.getDashboardActivityFeed({
    activityLogs,
    activityLogsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Feed</CardTitle>
        <CardDescription>
          Recent front-desk, sales, and member activity from the CRM shell.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {activityFeed.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4 text-sm text-[var(--muted)]">
            No recent CRM activity is available yet.
          </div>
        ) : null}
        {activityFeed.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-white/[0.02] p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <Badge variant={getToneVariant(activity.tone)}>{activity.time}</Badge>
                <p className="text-sm font-medium">{activity.title}</p>
              </div>
              <p className="mt-2 text-sm text-[var(--muted)]">{activity.description}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default ActivityFeed;
