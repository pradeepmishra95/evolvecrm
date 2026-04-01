'use client';

import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { usePaymentStore } from '@/store/use-payment-store';

export function PaymentsStats() {
  const payments = usePaymentStore((state) => state.payments);

  const collected = payments
    .filter((payment) => payment.status === 'paid')
    .reduce((sum, payment) => sum + payment.amount, 0);
  const pending = payments
    .filter((payment) => payment.status === 'pending' || payment.status === 'overdue')
    .reduce((sum, payment) => sum + payment.amount, 0);
  const refunded = payments
    .filter((payment) => payment.status === 'refunded')
    .reduce((sum, payment) => sum + payment.amount, 0);

  const items = [
    { label: 'Transactions', value: payments.length.toLocaleString('en-IN') },
    { label: 'Collected', value: formatCurrency(collected) },
    { label: 'Pending Dues', value: formatCurrency(pending) },
    { label: 'Refunded', value: formatCurrency(refunded) },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default PaymentsStats;
