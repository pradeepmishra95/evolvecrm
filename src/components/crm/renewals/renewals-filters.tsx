'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatMemberPlan } from '@/lib/member';
import { formatRenewalStatus } from '@/lib/renewal';
import { useRenewalStore } from '@/store/use-renewal-store';
import { memberPlans } from '@/types/member';
import { renewalStatuses } from '@/types/renewal';
import type { MemberPlan } from '@/types/member';
import type { RenewalStatus } from '@/types/renewal';

export function RenewalsFilters() {
  const {
    search,
    statusFilter,
    planFilter,
    setSearch,
    setStatusFilter,
    setPlanFilter,
  } = useRenewalStore();

  return (
    <FilterBar className="xl:grid-cols-[minmax(0,1fr)_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by member, phone, or program..."
          className="pl-9"
        />
      </div>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as 'all' | RenewalStatus)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
        {renewalStatuses.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatRenewalStatus(status)}
          </option>
        ))}
      </Select>

      <Select
        value={planFilter}
        onChange={(event) => setPlanFilter(event.target.value as 'all' | MemberPlan)}
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Plans
        </option>
        {memberPlans.map((plan) => (
          <option
            key={plan}
            value={plan}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatMemberPlan(plan)}
          </option>
        ))}
      </Select>
    </FilterBar>
  );
}

export default RenewalsFilters;
