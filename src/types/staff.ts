export { staffStatuses } from '@/types/settings';
export type { StaffRole, StaffStatus } from '@/types/settings';
import type { StaffRole, StaffStatus } from '@/types/settings';

export const staffAreas = [
  'Front Desk',
  'Sales Desk',
  'MMA Floor',
  'Calisthenics Studio',
  'PT Studio',
  'Operations',
] as const;

export type StaffArea = (typeof staffAreas)[number];

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  status: StaffStatus;
  assignedArea?: StaffArea;
}
