import type { StaffRole } from '@/types/settings';
import type { StaffArea, StaffMember, StaffStatus } from '@/types/staff';

export interface CreateStaffMemberInput {
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  status?: StaffStatus;
  assignedArea?: StaffArea;
}

export const staffService = {
  create(input: CreateStaffMemberInput): StaffMember {
    return {
      id: `staff_${crypto.randomUUID()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      role: input.role,
      status: input.status ?? 'active',
      assignedArea: input.assignedArea,
    };
  },

  toggleStatus(member: StaffMember): StaffMember {
    return {
      ...member,
      status: member.status === 'active' ? 'inactive' : 'active',
    };
  },
};
