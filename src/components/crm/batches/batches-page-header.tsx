'use client';

import { AddBatchDialog } from '@/components/crm/batches/add-batch-dialog';

export function BatchesPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Batches</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Organize class batches, coach ownership, capacity, and schedule health.
        </p>
      </div>

      <AddBatchDialog />
    </div>
  );
}

export default BatchesPageHeader;
