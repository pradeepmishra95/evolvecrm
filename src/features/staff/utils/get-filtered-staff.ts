import type { StaffRole } from '@/types/settings';
import type { StaffMember, StaffStatus } from '@/types/staff';

interface GetFilteredStaffInput {
  staff: StaffMember[];
  search: string;
  roleFilter: 'all' | StaffRole;
  statusFilter: 'all' | StaffStatus;
}

export function getFilteredStaff({
  staff,
  search,
  roleFilter,
  statusFilter,
}: GetFilteredStaffInput) {
  const query = search.trim().toLowerCase();

  return staff.filter((member) => {
    const matchesSearch =
      query.length === 0 ||
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.phone.includes(query) ||
      member.assignedArea?.toLowerCase().includes(query);

    const matchesRole = roleFilter === 'all' || member.role === roleFilter;
    const matchesStatus =
      statusFilter === 'all' || member.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });
}
