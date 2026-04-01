export const attendanceStatuses = ['present', 'absent'] as const;

export type AttendanceStatus = (typeof attendanceStatuses)[number];

export interface AttendanceRecord {
  id: string;
  memberId: string;
  date: string;
  status: AttendanceStatus;
}
