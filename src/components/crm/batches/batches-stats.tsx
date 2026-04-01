'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useBatchStore } from '@/store/use-batch-store';

export function BatchesStats() {
  const batches = useBatchStore((state) => state.batches);

  const capacity = batches.reduce((sum, batch) => sum + batch.capacity, 0);
  const enrolled = batches.reduce((sum, batch) => sum + batch.enrolledCount, 0);
  const occupancy = capacity > 0 ? Math.round((enrolled / capacity) * 100) : 0;
  const seatsAvailable = Math.max(capacity - enrolled, 0);

  const items = [
    { label: 'Total Batches', value: batches.length.toLocaleString('en-IN') },
    {
      label: 'Active Batches',
      value: batches.filter((batch) => batch.active).length.toLocaleString('en-IN'),
    },
    { label: 'Occupancy', value: `${occupancy}%` },
    { label: 'Seats Available', value: seatsAvailable.toLocaleString('en-IN') },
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

export default BatchesStats;
