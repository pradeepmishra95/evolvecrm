'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useStaffStore } from '@/store/use-staff-store';
import type { StaffRole } from '@/types/settings';
import type { StaffStatus } from '@/types/staff';

const roleOptions: Array<{ label: string; value: 'all' | StaffRole }> = [
  { label: 'All Roles', value: 'all' },
  { label: 'Admin', value: 'admin' },
  { label: 'Sales', value: 'sales' },
  { label: 'Coach', value: 'coach' },
  { label: 'Reception', value: 'reception' },
];

export function StaffFilters() {
  const {
    search,
    roleFilter,
    statusFilter,
    setSearch,
    setRoleFilter,
    setStatusFilter,
  } = useStaffStore();

  return (
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by staff, email, phone, or assigned area..."
          className="pl-9"
        />
      </div>

      <Select
        value={roleFilter}
        onChange={(event) => setRoleFilter(event.target.value as 'all' | StaffRole)}
      >
        {roleOptions.map((option) => (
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
          setStatusFilter(event.target.value as 'all' | StaffStatus)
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

export default StaffFilters;
