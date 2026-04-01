import type { BatchType } from '@/types/batch';

export function formatBatchType(type: BatchType) {
  switch (type) {
    case 'pt':
      return 'PT';
    default:
      return type.charAt(0).toUpperCase() + type.slice(1);
  }
}

export function getBatchTypeBadgeVariant(type: BatchType) {
  switch (type) {
    case 'morning':
      return 'info';
    case 'evening':
      return 'warning';
    case 'kids':
      return 'default';
    case 'pt':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function getBatchAvailability(capacity: number, enrolledCount: number) {
  const spotsLeft = Math.max(capacity - enrolledCount, 0);

  if (spotsLeft === 0) {
    return {
      label: 'Full',
      spotsLeft,
      variant: 'danger' as const,
    };
  }

  if (spotsLeft <= 3) {
    return {
      label: 'Limited',
      spotsLeft,
      variant: 'warning' as const,
    };
  }

  return {
    label: 'Open',
    spotsLeft,
    variant: 'success' as const,
  };
}
