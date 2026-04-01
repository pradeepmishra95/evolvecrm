"use client";

import { useEffect } from 'react';
import { RenewalsFilters } from '@/components/crm/renewals/renewals-filters';
import { RenewalsPageHeader } from '@/components/crm/renewals/renewals-page-header';
import { RenewalsStats } from '@/components/crm/renewals/renewals-stats';
import { RenewalsTable } from '@/components/crm/renewals/renewals-table';
import { useRenewalStore } from '@/store/use-renewal-store';

export default function RenewalsPage() {
  const fetchRenewals = useRenewalStore((state) => state.fetchRenewals);
  const hasFetched = useRenewalStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchRenewals();
  }, [fetchRenewals, hasFetched]);

  return (
    <section className="space-y-6">
      <RenewalsPageHeader />
      <RenewalsStats />
      <RenewalsFilters />
      <RenewalsTable />
    </section>
  );
}
