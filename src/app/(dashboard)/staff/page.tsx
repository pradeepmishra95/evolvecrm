import { StaffFilters } from '@/components/crm/staff/staff-filters';
import { StaffPageHeader } from '@/components/crm/staff/staff-page-header';
import { StaffStats } from '@/components/crm/staff/staff-stats';
import { StaffTable } from '@/components/crm/staff/staff-table';

export default function StaffPage() {
  return (
    <section className="space-y-6">
      <StaffPageHeader />
      <StaffStats />
      <StaffFilters />
      <StaffTable />
    </section>
  );
}
