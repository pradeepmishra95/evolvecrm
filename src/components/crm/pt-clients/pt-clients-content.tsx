'use client';

import { PTClientsGrid } from '@/components/crm/pt-clients/pt-clients-grid';
import { PTClientsTable } from '@/components/crm/pt-clients/pt-clients-table';
import { usePTClientStore } from '@/store/use-pt-client-store';

export function PTClientsContent() {
  const view = usePTClientStore((state) => state.view);

  return view === 'cards' ? <PTClientsGrid /> : <PTClientsTable />;
}

export default PTClientsContent;
