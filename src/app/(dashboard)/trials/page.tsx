"use client";

import { useEffect } from 'react';
import { TrialsFilters } from '@/components/crm/trials/trials-filters';
import { TrialsPageHeader } from '@/components/crm/trials/trials-page-header';
import { TrialsStats } from '@/components/crm/trials/trials-stats';
import { TrialsTable } from '@/components/crm/trials/trials-table';
import { useTrialStore } from '@/store/use-trial-store';

export default function TrialsPage() {
  const fetchTrials = useTrialStore((state) => state.fetchTrials);
  const hasFetched = useTrialStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchTrials();
  }, [fetchTrials, hasFetched]);

  return (
    <section className="space-y-6">
      <TrialsPageHeader />
      <TrialsStats />
      <TrialsFilters />
      <TrialsTable />
    </section>
  );
}
