import type { AttendanceRecord } from '@/types/attendance';

export const mockAttendance: AttendanceRecord[] = [
  {
    id: 'att_1',
    memberId: 'mem_1',
    date: '2026-03-29',
    status: 'present',
  },
  {
    id: 'att_2',
    memberId: 'mem_2',
    date: '2026-03-29',
    status: 'present',
  },
  {
    id: 'att_3',
    memberId: 'mem_3',
    date: '2026-03-29',
    status: 'present',
  },
  {
    id: 'att_4',
    memberId: 'mem_5',
    date: '2026-03-29',
    status: 'absent',
  },
  {
    id: 'att_5',
    memberId: 'mem_6',
    date: '2026-03-28',
    status: 'present',
  },
];
