'use client';

import Link from 'next/link';

export function LeadsPageHeader() {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Walk-in Leads</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          View only kiosk and front-desk enquiries in a spreadsheet-style listing.
        </p>
      </div>

      <Link
        href="/kiosk"
        className="inline-flex h-10 items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-medium text-black transition hover:opacity-90"
      >
        Add Enquiry
      </Link>
    </div>
  );
}

export default LeadsPageHeader;
