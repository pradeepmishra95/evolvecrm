'use client';

import { AddTrialDialog } from '@/components/crm/trials/add-trial-dialog';

export function TrialsPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Trials</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage trial bookings, attendance confirmation, and conversion follow-ups.
        </p>
      </div>

      <AddTrialDialog />
    </div>
  );
}

export default TrialsPageHeader;
