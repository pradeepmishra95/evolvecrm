import type { AttendanceRecord } from '@/types/attendance';
import type { Member } from '@/types/member';

interface Params {
  attendance: AttendanceRecord[];
  members: Member[];
  search: string;
  date: string;
  statusFilter: 'all' | 'present' | 'absent';
}

export function getFilteredAttendance({
  attendance,
  members,
  search,
  date,
  statusFilter,
}: Params) {
  return attendance.filter((record) => {
    const member = members.find((item) => item.id === record.memberId);
    const query = search.trim().toLowerCase();

    const matchesSearch =
      query.length === 0 ||
      member?.name.toLowerCase().includes(query) ||
      member?.phone.toLowerCase().includes(query);

    const matchesDate = date.length === 0 || record.date === date;
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;

    return Boolean(matchesSearch) && matchesDate && matchesStatus;
  });
}
