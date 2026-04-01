import type { MemberProgram } from '@/types/member';

export function getPlanStatusBadgeVariant(active: boolean) {
  return active ? 'success' : 'neutral';
}

export function formatPlanStatus(active: boolean) {
  return active ? 'Active' : 'Inactive';
}

export function getPlanProgramBadgeVariant(program: MemberProgram) {
  switch (program) {
    case 'pt':
      return 'warning';
    case 'calisthenics':
      return 'info';
    default:
      return 'default';
  }
}
