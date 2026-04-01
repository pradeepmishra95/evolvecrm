import { PlansFilters } from '@/components/crm/plans/plans-filters';
import { PlansGrid } from '@/components/crm/plans/plans-grid';
import { PlansPageHeader } from '@/components/crm/plans/plans-page-header';
import { PlansStats } from '@/components/crm/plans/plans-stats';

export default function PlansPage() {
  return (
    <section className="space-y-6">
      <PlansPageHeader />
      <PlansStats />
      <PlansFilters />
      <PlansGrid />
    </section>
  );
}
