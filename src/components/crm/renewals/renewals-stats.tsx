'use client';

import { Card, CardContent } from '@/components/ui/card';
import { getDaysFromToday } from '@/lib/date';
import { formatCurrency } from '@/lib/utils';
import { useRenewalStore } from '@/store/use-renewal-store';

export function RenewalsStats() {
  const renewals = useRenewalStore((state) => state.renewals);

  const dueSoon = renewals.filter((renewal) => {
    const daysRemaining = getDaysFromToday(renewal.expiryDate);
    return renewal.renewalStatus !== 'renewed' && daysRemaining >= 0 && daysRemaining <= 7;
  }).length;

  const overdue = renewals.filter((renewal) => renewal.renewalStatus === 'overdue').length;
  const amountAtRisk = renewals
    .filter((renewal) => renewal.renewalStatus !== 'renewed')
    .reduce((sum, renewal) => sum + renewal.amount, 0);

  const items = [
    { label: 'Renewal Pipeline', value: renewals.length.toLocaleString('en-IN') },
    { label: 'Due in 7 Days', value: dueSoon.toLocaleString('en-IN') },
    { label: 'Overdue', value: overdue.toLocaleString('en-IN') },
    { label: 'Amount at Risk', value: formatCurrency(amountAtRisk) },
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

export default RenewalsStats;
