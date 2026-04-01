import type { PTClient } from '@/types/pt-client';
import { formatDateLabel } from '@/lib/date';

export function getPTClientStatusBadgeVariant(status: PTClient['status']) {
  switch (status) {
    case 'active':
      return 'success';
    case 'completed':
      return 'info';
    case 'expired':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function formatPTClientStatus(status: PTClient['status']) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getPTProgress(
  client: Pick<PTClient, 'sessionsTotal' | 'sessionsLeft'>
) {
  if (client.sessionsTotal <= 0) return 0;
  const completed = client.sessionsTotal - client.sessionsLeft;

  return Math.max(
    0,
    Math.min(100, Math.round((completed / client.sessionsTotal) * 100))
  );
}

export function formatNextSession(nextSessionAt?: string) {
  if (!nextSessionAt) return 'Schedule pending';
  return formatDateLabel(nextSessionAt, 'dd MMM • hh:mm a');
}
