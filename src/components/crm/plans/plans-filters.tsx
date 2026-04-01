'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { usePlanStore } from '@/store/use-plan-store';
import type { MemberPlan, MemberProgram } from '@/types/member';

const programOptions: Array<{ label: string; value: 'all' | MemberProgram }> = [
  { label: 'All Programs', value: 'all' },
  { label: 'MMA', value: 'mma' },
  { label: 'Calisthenics', value: 'calisthenics' },
  { label: 'Personal Training', value: 'pt' },
];

const durationOptions: Array<{ label: string; value: 'all' | MemberPlan }> = [
  { label: 'All Durations', value: 'all' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Half-Yearly', value: 'half-yearly' },
];

export function PlansFilters() {
  const {
    search,
    programFilter,
    durationFilter,
    statusFilter,
    setSearch,
    setProgramFilter,
    setDurationFilter,
    setStatusFilter,
  } = usePlanStore();

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by plan, feature, or tag..."
          className="pl-9"
        />
      </div>

      <Select
        value={programFilter}
        onChange={(event) =>
          setProgramFilter(event.target.value as 'all' | MemberProgram)
        }
      >
        {programOptions.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {option.label}
          </option>
        ))}
      </Select>

      <Select
        value={durationFilter}
        onChange={(event) =>
          setDurationFilter(event.target.value as 'all' | MemberPlan)
        }
      >
        {durationOptions.map((option) => (
          <option
            key={option.value}
            value={option.value}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {option.label}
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

export default PlansFilters;
