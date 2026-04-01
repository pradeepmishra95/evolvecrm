import type { BadgeVariant } from '@/components/ui/badge';
import type { StaffRole } from '@/types/settings';
import type { StaffStatus } from '@/types/staff';

export function getStaffRoleBadgeVariant(role: StaffRole): BadgeVariant {
  switch (role) {
    case 'admin':
      return 'default';
    case 'sales':
      return 'info';
    case 'coach':
      return 'warning';
    case 'reception':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function getStaffStatusBadgeVariant(status: StaffStatus): BadgeVariant {
  return status === 'active' ? 'success' : 'danger';
}

export function formatStaffRole(role: StaffRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}
