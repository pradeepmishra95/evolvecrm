import { BatchesFilters } from '@/components/crm/batches/batches-filters';
import { BatchesGrid } from '@/components/crm/batches/batches-grid';
import { BatchesPageHeader } from '@/components/crm/batches/batches-page-header';
import { BatchesStats } from '@/components/crm/batches/batches-stats';

export default function BatchesPage() {
  return (
    <section className="space-y-6">
      <BatchesPageHeader />
      <BatchesStats />
      <BatchesFilters />
      <BatchesGrid />
    </section>
  );
}
