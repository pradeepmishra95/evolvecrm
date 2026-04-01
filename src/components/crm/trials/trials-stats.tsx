'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useTrialStore } from '@/store/use-trial-store';

export function TrialsStats() {
  const trials = useTrialStore((state) => state.trials);
  const today = new Date().toISOString().slice(0, 10);

  const items = [
    { label: 'Total Trials', value: trials.length },
    {
      label: 'Today Bookings',
      value: trials.filter((trial) => trial.trialDate === today).length,
    },
    {
      label: 'Attended',
      value: trials.filter((trial) => trial.status === 'attended').length,
    },
    {
      label: 'Converted',
      value: trials.filter((trial) => trial.status === 'converted').length,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">
              {item.value.toLocaleString('en-IN')}
            </h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default TrialsStats;
