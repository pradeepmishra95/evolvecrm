'use client';

import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { usePlanStore } from '@/store/use-plan-store';

export function PlansStats() {
  const plans = usePlanStore((state) => state.plans);

  const averagePrice =
    plans.length > 0
      ? Math.round(plans.reduce((sum, plan) => sum + plan.price, 0) / plans.length)
      : 0;

  const items = [
    { label: 'Total Plans', value: plans.length.toLocaleString('en-IN') },
    {
      label: 'Active Plans',
      value: plans.filter((plan) => plan.active).length.toLocaleString('en-IN'),
    },
    {
      label: 'Average Ticket Size',
      value: formatCurrency(averagePrice),
    },
    {
      label: 'PT Plans',
      value: plans.filter((plan) => plan.program === 'pt').length.toLocaleString('en-IN'),
    },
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

export default PlansStats;
