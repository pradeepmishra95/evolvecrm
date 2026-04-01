'use client';

import { AddPTClientDialog } from '@/components/crm/pt-clients/add-pt-client-dialog';
import { PTClientsViewToggle } from '@/components/crm/pt-clients/pt-clients-view-toggle';

export function PTClientsPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">PT Clients</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Track personal training packages, sessions, trainers, and progress.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <PTClientsViewToggle />
        <AddPTClientDialog />
      </div>
    </div>
  );
}
