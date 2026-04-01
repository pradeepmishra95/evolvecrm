"use client";

import { useEffect } from 'react';
import { PTClientsContent } from '@/components/crm/pt-clients/pt-clients-content';
import { PTClientDetailDrawer } from '@/components/crm/pt-clients/pt-client-detail-drawer';
import { PTClientsFilters } from '@/components/crm/pt-clients/pt-clients-filters';
import { PTClientsPageHeader } from '@/components/crm/pt-clients/pt-clients-page-header';
import { PTClientsStats } from '@/components/crm/pt-clients/pt-clients-stats';
import { usePTClientStore } from '@/store/use-pt-client-store';

export default function PTClientsPage() {
  const fetchPTClients = usePTClientStore((state) => state.fetchPTClients);
  const hasFetched = usePTClientStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchPTClients();
  }, [fetchPTClients, hasFetched]);

  return (
    <section className="space-y-6">
      <PTClientsPageHeader />
      <PTClientsStats />
      <PTClientsFilters />
      <PTClientsContent />
      <PTClientDetailDrawer />
    </section>
  );
}
