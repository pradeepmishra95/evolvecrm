'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatPTClientStatus } from '@/lib/pt-client';
import { usePTClientStore } from '@/store/use-pt-client-store';
import { ptClientStatuses } from '@/types/pt-client';

export function PTClientsFilters() {
  const search = usePTClientStore((state) => state.search);
  const statusFilter = usePTClientStore((state) => state.statusFilter);
  const setSearch = usePTClientStore((state) => state.setSearch);
  const setStatusFilter = usePTClientStore((state) => state.setStatusFilter);

  return (
    <FilterBar className="lg:grid-cols-[minmax(0,1fr)_220px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search member, phone, trainer, or package..."
          className="pl-9"
        />
      </div>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as 'all' | 'active' | 'completed' | 'expired')
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
        {ptClientStatuses.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatPTClientStatus(status)}
          </option>
        ))}
      </Select>
    </FilterBar>
  );
}
