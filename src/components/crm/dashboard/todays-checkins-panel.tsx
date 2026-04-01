'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { formatMemberProgram } from '@/lib/member';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useMemberStore } from '@/store/use-member-store';

export function TodaysCheckinsPanel() {
  const attendance = useAttendanceStore((state) => state.attendance);
  const members = useMemberStore((state) => state.members);
  const membersHasFetched = useMemberStore((state) => state.hasFetched);
  const membersDataSource = useMemberStore((state) => state.dataSource);
  const todaysCheckins = analyticsService.getDashboardTodayCheckins({
    attendance,
    attendanceMeta: { hasFetched: true, dataSource: 'mock' },
    members,
    membersMeta: {
      hasFetched: membersHasFetched,
      dataSource: membersDataSource,
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today&apos;s Check-ins</CardTitle>
        <CardDescription>
          Live operations snapshot for member attendance on the floor.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
            <p className="text-sm text-[var(--muted)]">Present</p>
            <p className="mt-2 text-2xl font-semibold">{todaysCheckins.presentCount}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
            <p className="text-sm text-[var(--muted)]">Absent</p>
            <p className="mt-2 text-2xl font-semibold">{todaysCheckins.absentCount}</p>
          </div>
        </div>

        <div className="space-y-3">
          {todaysCheckins.records.length === 0 ? (
            <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4 text-sm text-[var(--muted)]">
              No attendance records available for the selected analytics window.
            </div>
          ) : null}
          {todaysCheckins.records.map((record) => {
            return (
              <div
                key={record.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-white/[0.02] p-3"
              >
                <div>
                  <p className="text-sm font-medium">{record.memberName}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {record.memberProgram
                      ? formatMemberProgram(record.memberProgram)
                      : 'Program unavailable'}
                  </p>
                </div>
                <Badge variant={record.status === 'present' ? 'success' : 'danger'}>
                  {record.status === 'present' ? 'Checked In' : 'Absent'}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default TodaysCheckinsPanel;
