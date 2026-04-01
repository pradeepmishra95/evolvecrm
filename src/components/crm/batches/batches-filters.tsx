'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useBatchStore } from '@/store/use-batch-store';
import { batchTypes } from '@/types/batch';
import type { BatchType } from '@/types/batch';

export function BatchesFilters() {
  const {
    search,
    typeFilter,
    statusFilter,
    setSearch,
    setTypeFilter,
    setStatusFilter,
  } = useBatchStore();

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by batch, coach, or time slot..."
          className="pl-9"
        />
      </div>

      <Select
        value={typeFilter}
        onChange={(event) => setTypeFilter(event.target.value as 'all' | BatchType)}
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Types
        </option>
        {batchTypes.map((type) => (
          <option
            key={type}
            value={type}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {type === 'pt'
              ? 'PT'
              : type.charAt(0).toUpperCase() + type.slice(1)}
          </option>
        ))}
      </Select>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as 'all' | 'active' | 'inactive')
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
        <option value="active" className="bg-[var(--panel)] text-[var(--text)]">
          Active
        </option>
        <option value="inactive" className="bg-[var(--panel)] text-[var(--text)]">
          Inactive
        </option>
      </Select>
    </div>
  );
}

export default BatchesFilters;
