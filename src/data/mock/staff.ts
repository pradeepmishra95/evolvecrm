import { mockStaffUsers } from '@/data/mock/settings';
import type { StaffArea, StaffMember } from '@/types/staff';

const assignedAreaById: Record<string, StaffArea> = {
  staff_1: 'Operations',
  staff_2: 'Sales Desk',
  staff_3: 'MMA Floor',
};

const seededStaff: StaffMember[] = mockStaffUsers.map((member) => ({
  ...member,
  assignedArea: assignedAreaById[member.id] ?? 'Operations',
}));

export const mockStaff: StaffMember[] = [
  ...seededStaff,
  {
    id: 'staff_4',
    name: 'Ananya Deshmukh',
    email: 'ananya@gymcrm.com',
    phone: '9812304500',
    role: 'reception',
    status: 'active',
    assignedArea: 'Front Desk',
  },
  {
    id: 'staff_5',
    name: 'Karan Sethi',
    email: 'karan@gymcrm.com',
    phone: '9812304501',
    role: 'coach',
    status: 'inactive',
    assignedArea: 'PT Studio',
  },
];
