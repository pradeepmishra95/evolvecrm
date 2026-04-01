'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatLeadStage } from '@/lib/lead';
import { useLeadStore } from '@/store/use-lead-store';
import { leadStages } from '@/types/lead';
import type { LeadStage } from '@/types/lead';

export function LeadsFilters() {
  const search = useLeadStore((s) => s.search);
  const setSearch = useLeadStore((s) => s.setSearch);
  const stageFilter = useLeadStore((s) => s.stageFilter);
  const setStageFilter = useLeadStore((s) => s.setStageFilter);

  return (
    <FilterBar className="xl:grid-cols-[minmax(0,1fr)_220px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          placeholder="Search by lead name, phone, assignee, notes, or call enquiry"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Select
        value={stageFilter}
        onChange={(e) => setStageFilter(e.target.value as 'all' | LeadStage)}
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All stages
        </option>
        {leadStages.map((stage) => (
          <option
            key={stage}
            value={stage}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatLeadStage(stage)}
          </option>
        ))}
      </Select>
    </FilterBar>
  );
}

export default LeadsFilters;
