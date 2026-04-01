"use client";

import { useEffect } from 'react';
import { LeadsContent } from '@/components/crm/leads/leads-content';
import { LeadsPageHeader } from '@/components/crm/leads/leads-page-header';
import { useLeadStore } from '@/store/use-lead-store';

export default function LeadsPage() {
  const fetchLeads = useLeadStore((state) => state.fetchLeads);
  const hasFetched = useLeadStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchLeads();
  }, [fetchLeads, hasFetched]);

  useEffect(() => {
    if (!hasFetched) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void fetchLeads();
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [fetchLeads, hasFetched]);

  return (
    <section className="space-y-6">
      <LeadsPageHeader />
      <LeadsContent />
    </section>
  );
}
