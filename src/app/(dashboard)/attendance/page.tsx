'use client';

import { useEffect } from 'react';
import { AttendanceFilters } from '@/components/crm/attendance/attendance-filters';
import { AttendancePageHeader } from '@/components/crm/attendance/attendance-page-header';
import { AttendanceStats } from '@/components/crm/attendance/attendance-stats';
import { AttendanceTable } from '@/components/crm/attendance/attendance-table';
import { useAttendanceStore } from '@/store/use-attendance-store';

export default function AttendancePage() {
  const fetchAttendance = useAttendanceStore((state) => state.fetchAttendance);
  const hasFetched = useAttendanceStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchAttendance();
  }, [fetchAttendance, hasFetched]);

  return (
    <section className="space-y-6">
      <AttendancePageHeader />
      <AttendanceStats />
      <AttendanceFilters />
      <AttendanceTable />
    </section>
  );
}
