import type { Member, MemberPlan, MemberProgram, MemberStatus } from '@/types/member';
import { getDaysFromToday } from '@/lib/date';

export function getMemberStatusBadgeVariant(status: MemberStatus) {
  switch (status) {
    case 'active':
      return 'success';
    case 'frozen':
      return 'warning';
    case 'expired':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function formatMemberStatus(status: MemberStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatMemberProgram(program: MemberProgram) {
  switch (program) {
    case 'mma':
      return 'MMA';
    case 'calisthenics':
      return 'Calisthenics';
    case 'pt':
      return 'Personal Training';
    default:
      return program;
  }
}

export function formatMemberPlan(plan: MemberPlan) {
  switch (plan) {
    case 'monthly':
      return 'Monthly';
    case 'quarterly':
      return 'Quarterly';
    case 'half-yearly':
      return 'Half-Yearly';
    default:
      return plan;
  }
}

export function formatMemberId(id: string) {
  const numericId = Number(id.replace('mem_', ''));

  if (Number.isNaN(numericId)) {
    return id.toUpperCase();
  }

  return `MEM-${numericId.toString().padStart(3, '0')}`;
}

export function getMemberLifecycleTag(member: Pick<Member, 'expiryDate' | 'status'>) {
  if (member.status === 'frozen') {
    return { label: 'Frozen', variant: 'warning' as const };
  }

  if (member.status === 'expired') {
    return { label: 'Expired', variant: 'danger' as const };
  }

  const daysRemaining = getDaysFromToday(member.expiryDate);

  if (daysRemaining < 0) {
    return { label: `${Math.abs(daysRemaining)}d overdue`, variant: 'danger' as const };
  }

  if (daysRemaining === 0) {
    return { label: 'Due today', variant: 'warning' as const };
  }

  if (daysRemaining <= 7) {
    return { label: `Due in ${daysRemaining}d`, variant: 'info' as const };
  }

  return null;
}
