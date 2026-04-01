'use client';

import { MarkAttendanceDialog } from '@/components/crm/attendance/mark-attendance-dialog';

export function AttendancePageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Track daily member attendance and update presence records.
        </p>
      </div>

      <MarkAttendanceDialog />
    </div>
  );
}
