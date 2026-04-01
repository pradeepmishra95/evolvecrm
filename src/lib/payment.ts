import type { PaymentMethod, PaymentStatus } from '@/types/payment';

export function getPaymentStatusBadgeVariant(status: PaymentStatus) {
  switch (status) {
    case 'paid':
      return 'success';
    case 'pending':
      return 'warning';
    case 'overdue':
      return 'danger';
    case 'refunded':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function getPaymentMethodBadgeVariant(method: PaymentMethod) {
  return method === 'upi' ? 'info' : 'neutral';
}

export function formatPaymentStatus(status: PaymentStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatPaymentMethod(method: PaymentMethod) {
  return method.toUpperCase();
}
