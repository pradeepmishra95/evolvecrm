'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatMemberProgram, formatMemberStatus } from '@/lib/member';
import { useMemberStore } from '@/store/use-member-store';
import { memberPrograms, memberStatuses } from '@/types/member';
import type { MemberProgram, MemberStatus } from '@/types/member';

export function MembersFilters() {
  const {
    search,
    statusFilter,
    programFilter,
    setSearch,
    setStatusFilter,
    setProgramFilter,
  } = useMemberStore();

  return (
    <FilterBar className="lg:grid-cols-[minmax(0,1fr)_180px_220px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, phone, program..."
          className="pl-9"
        />
      </div>

      <Select
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value as 'all' | MemberStatus)}
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
        {memberStatuses.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatMemberStatus(status)}
          </option>
        ))}
      </Select>

      <Select
        value={programFilter}
        onChange={(event) => setProgramFilter(event.target.value as 'all' | MemberProgram)}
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
    </FilterBar>
  );
}

export default MembersFilters;
