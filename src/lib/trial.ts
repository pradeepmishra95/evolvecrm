import type { TrialSource, TrialStatus } from '@/types/trial';

export function getTrialStatusBadgeVariant(status: TrialStatus) {
  switch (status) {
    case 'confirmed':
      return 'info';
    case 'attended':
    case 'converted':
      return 'success';
    case 'no-show':
      return 'danger';
    default:
      return 'warning';
  }
}

export function formatTrialStatus(status: TrialStatus) {
  return status
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatTrialSource(source: TrialSource) {
  if (source === 'walk-in') return 'Walk-in';
  return source.charAt(0).toUpperCase() + source.slice(1);
}

export function getNextTrialStatus(status: TrialStatus): TrialStatus | null {
  switch (status) {
    case 'booked':
      return 'confirmed';
    case 'confirmed':
      return 'attended';
    case 'attended':
      return 'converted';
    default:
      return null;
  }
}
