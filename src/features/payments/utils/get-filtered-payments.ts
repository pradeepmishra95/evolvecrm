import type { Payment, PaymentMethod, PaymentStatus } from '@/types/payment';

interface GetFilteredPaymentsInput {
  payments: Payment[];
  search: string;
  statusFilter: 'all' | PaymentStatus;
  methodFilter: 'all' | PaymentMethod;
}

export function getFilteredPayments({
  payments,
  search,
  statusFilter,
  methodFilter,
}: GetFilteredPaymentsInput) {
  const query = search.trim().toLowerCase();

  return payments.filter((payment) => {
    const matchesSearch =
      query.length === 0 ||
      payment.memberName.toLowerCase().includes(query) ||
      payment.phone.includes(query) ||
      payment.reference?.toLowerCase().includes(query) ||
      payment.notes?.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === 'all' || payment.status === statusFilter;
    const matchesMethod =
      methodFilter === 'all' || payment.method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });
}
