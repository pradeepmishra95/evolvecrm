'use client';

import { AddPlanDialog } from '@/components/crm/plans/add-plan-dialog';

export function PlansPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Plans</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage active pricing plans, program packaging, and sales-ready offers.
        </p>
      </div>

      <AddPlanDialog />
    </div>
  );
}

export default PlansPageHeader;
