'use client';

export function RenewalsPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Renewals</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Follow expiring memberships, reduce overdue revenue, and close renewals faster.
        </p>
      </div>
    </div>
  );
}

export default RenewalsPageHeader;
