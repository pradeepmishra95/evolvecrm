'use client';

import { AddStaffDialog } from '@/components/crm/staff/add-staff-dialog';

export function StaffPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Staff</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          View team coverage, role allocation, and staff availability in one place.
        </p>
      </div>

      <AddStaffDialog />
    </div>
  );
}

export default StaffPageHeader;
