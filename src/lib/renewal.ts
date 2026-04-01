import { getDaysFromToday } from '@/lib/date';
import type { RenewalStatus } from '@/types/renewal';

export function getRenewalStatusBadgeVariant(status: RenewalStatus) {
  switch (status) {
    case 'renewed':
      return 'success';
    case 'due':
      return 'warning';
    case 'overdue':
      return 'danger';
    default:
      return 'info';
  }
}

export function formatRenewalStatus(status: RenewalStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getRenewalStatusFromExpiryDate(
  expiryDate: string,
  persistedStatus?: RenewalStatus
) {
  if (persistedStatus === 'renewed') {
    return 'renewed';
  }

  const daysRemaining = getDaysFromToday(expiryDate);

  if (daysRemaining < 0) {
    return 'overdue';
  }

  if (daysRemaining <= 7) {
    return 'due';
  }

  return 'upcoming';
}

export function formatDaysRemaining(daysRemaining: number) {
  if (daysRemaining === 0) return 'Due today';
  if (daysRemaining < 0) return `${Math.abs(daysRemaining)} days overdue`;
  return `${daysRemaining} days left`;
}
