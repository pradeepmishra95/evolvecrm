'use client';

import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getFilteredAttendance } from '@/features/attendance/utils/get-filtered-attendance';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useMemberStore } from '@/store/use-member-store';
import type { AttendanceStatus } from '@/types/attendance';

export function AttendanceTable() {
  const {
    attendance,
    search,
    selectedDate,
    statusFilter,
    updateAttendanceAsync,
  } = useAttendanceStore();
  const members = useMemberStore((state) => state.members);

  const filteredAttendance = getFilteredAttendance({
    attendance,
    members,
    search,
    date: selectedDate,
    statusFilter,
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel)] shadow-[var(--shadow-soft)]">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Update Status</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredAttendance.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-12 text-center text-[var(--muted)]">
                No attendance records found.
              </TableCell>
            </TableRow>
          ) : (
            filteredAttendance.map((record) => {
              const member = members.find((item) => item.id === record.memberId);

              return (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{member?.name ?? 'Unknown Member'}</TableCell>
                  <TableCell>{member?.phone ?? '—'}</TableCell>
                  <TableCell className="uppercase">{member?.program ?? '—'}</TableCell>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>
                    <Badge variant={record.status === 'present' ? 'success' : 'danger'}>
                      {record.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="min-w-[180px]">
                    <Select
                      value={record.status}
                      onChange={(event) =>
                        void updateAttendanceAsync({
                          id: record.id,
                          status: event.target.value as AttendanceStatus,
                        })
                      }
                    >
                      <option value="present" className="bg-[var(--panel)] text-[var(--text)]">
                        Present
                      </option>
                      <option value="absent" className="bg-[var(--panel)] text-[var(--text)]">
                        Absent
                      </option>
                    </Select>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
