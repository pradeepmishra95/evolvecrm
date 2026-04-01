'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useAttendanceStore } from '@/store/use-attendance-store';

export function AttendanceStats() {
  const attendance = useAttendanceStore((state) => state.attendance);
  const selectedDate = useAttendanceStore((state) => state.selectedDate);

  const todayRecords = attendance.filter((record) => record.date === selectedDate);
  const present = todayRecords.filter((record) => record.status === 'present').length;
  const absent = todayRecords.filter((record) => record.status === 'absent').length;
  const total = todayRecords.length;

  const items = [
    { label: 'Records for Date', value: total },
    { label: 'Present', value: present },
    { label: 'Absent', value: absent },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">
              {item.value.toLocaleString('en-IN')}
            </h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
