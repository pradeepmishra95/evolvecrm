'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFilteredBatches } from '@/features/batches/utils/get-filtered-batches';
import {
  formatBatchType,
  getBatchAvailability,
  getBatchTypeBadgeVariant,
} from '@/lib/batch';
import { useBatchStore } from '@/store/use-batch-store';

export function BatchesGrid() {
  const { batches, search, typeFilter, statusFilter, toggleBatchStatus } = useBatchStore();

  const filteredBatches = getFilteredBatches({
    batches,
    search,
    typeFilter,
    statusFilter,
  });

  if (filteredBatches.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-[var(--muted)]">
          No batches match the current filters.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {filteredBatches.map((batch) => {
        const availability = getBatchAvailability(batch.capacity, batch.enrolledCount);
        const occupancy = Math.round((batch.enrolledCount / batch.capacity) * 100);

        return (
          <Card key={batch.id}>
            <CardHeader className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{batch.name}</CardTitle>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {batch.timeSlot} • {batch.coach}
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Badge variant={getBatchTypeBadgeVariant(batch.type)}>
                    {formatBatchType(batch.type)}
                  </Badge>
                  <Badge variant={batch.active ? 'success' : 'neutral'}>
                    {batch.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                  <p className="text-sm text-[var(--muted)]">Capacity</p>
                  <p className="mt-2 text-xl font-semibold">{batch.capacity}</p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                  <p className="text-sm text-[var(--muted)]">Enrolled</p>
                  <p className="mt-2 text-xl font-semibold">{batch.enrolledCount}</p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                  <p className="text-sm text-[var(--muted)]">Availability</p>
                  <div className="mt-2">
                    <Badge variant={availability.variant}>{availability.label}</Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Occupancy</span>
                  <span>{occupancy}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/5">
                  <div
                    className="h-2 rounded-full bg-[var(--primary)]"
                    style={{ width: `${Math.min(occupancy, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--muted)]">
                  {availability.spotsLeft} seats left
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {batch.days.map((day) => (
                  <Badge key={day} variant="neutral">
                    {day}
                  </Badge>
                ))}
              </div>

              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant={batch.active ? 'ghost' : 'secondary'}
                  onClick={() => toggleBatchStatus(batch.id)}
                >
                  {batch.active ? 'Set Inactive' : 'Activate Batch'}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default BatchesGrid;
