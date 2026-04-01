'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useActivityLogStore } from '@/store/use-activity-log-store';

export function ActivityLogsStats() {
  const activityLogs = useActivityLogStore((state) => state.activityLogs);

  const critical = activityLogs.filter((entry) => entry.severity === 'danger').length;
  const successful = activityLogs.filter((entry) => entry.severity === 'success').length;
  const today = activityLogs.filter(
    (entry) => new Date(entry.timestamp).toDateString() === new Date().toDateString()
  ).length;
  const modulesCovered = new Set(activityLogs.map((entry) => entry.module)).size;

  const items = [
    { label: 'Events Logged', value: activityLogs.length.toLocaleString('en-IN') },
    { label: 'Today', value: today.toLocaleString('en-IN') },
    { label: 'Critical Events', value: critical.toLocaleString('en-IN') },
    { label: 'Successful Actions', value: successful.toLocaleString('en-IN') },
    { label: 'Modules Covered', value: modulesCovered.toLocaleString('en-IN') },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default ActivityLogsStats;
