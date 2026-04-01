'use client';

import { AddMemberDialog } from '@/components/crm/members/add-member-dialog';

export function MembersPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Members</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage active members, plans, renewals, and expiry tracking.
        </p>
      </div>

      <AddMemberDialog />
    </div>
  );
}

export default MembersPageHeader;
