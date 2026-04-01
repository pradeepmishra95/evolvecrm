'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useTrialStore } from '@/store/use-trial-store';
import { formatMemberProgram } from '@/lib/member';
import { formatTrialStatus } from '@/lib/trial';
import { memberPrograms, type MemberProgram } from '@/types/member';
import { trialStatuses } from '@/types/trial';
import type { TrialStatus } from '@/types/trial';

export function TrialsFilters() {
  const {
    search,
    statusFilter,
    programFilter,
    selectedDate,
    setSearch,
    setStatusFilter,
    setProgramFilter,
    setSelectedDate,
  } = useTrialStore();

  return (
    <FilterBar className="xl:grid-cols-[minmax(0,1fr)_180px_200px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, phone, coach, or source..."
          className="pl-9"
        />
      </div>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as 'all' | TrialStatus)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
        {trialStatuses.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatTrialStatus(status)}
          </option>
        ))}
      </Select>

      <Select
        value={programFilter}
        onChange={(event) =>
          setProgramFilter(event.target.value as 'all' | MemberProgram)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Programs
        </option>
        {memberPrograms.map((program) => (
          <option
            key={program}
            value={program}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatMemberProgram(program)}
          </option>
        ))}
      </Select>

      <Input
        type="date"
        value={selectedDate}
        onChange={(event) => setSelectedDate(event.target.value)}
      />
    </FilterBar>
  );
}

export default TrialsFilters;
