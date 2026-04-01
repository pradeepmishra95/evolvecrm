'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useAttendanceStore } from '@/store/use-attendance-store';

export function AttendanceSummary() {
  const attendance = useAttendanceStore((state) => state.attendance);
  const overview = analyticsService.getAttendanceOverview({
    attendance,
    attendanceMeta: { hasFetched: true, dataSource: 'mock' },
  });

  const items = [
    { label: 'Present Records', value: overview.present },
    { label: 'Absent Records', value: overview.absent },
    { label: 'Total Records', value: overview.total },
    { label: 'Attendance Rate', value: `${overview.rate}%` },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Summary</CardTitle>
        <CardDescription>Overall attendance performance snapshot.</CardDescription>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4"
          >
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h4 className="mt-2 text-2xl font-semibold">
              {typeof item.value === 'number'
                ? item.value.toLocaleString('en-IN')
                : item.value}
            </h4>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
