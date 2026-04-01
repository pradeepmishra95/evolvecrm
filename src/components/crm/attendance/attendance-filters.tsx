'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAttendanceStore } from '@/store/use-attendance-store';

export function AttendanceFilters() {
  const {
    search,
    selectedDate,
    statusFilter,
    setSearch,
    setSelectedDate,
    setStatusFilter,
  } = useAttendanceStore();

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by member name or phone..."
          className="pl-9"
        />
      </div>

      <Input
        type="date"
        value={selectedDate}
        onChange={(event) => setSelectedDate(event.target.value)}
      />

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as 'all' | 'present' | 'absent')
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
        <option value="present" className="bg-[var(--panel)] text-[var(--text)]">
          Present
        </option>
        <option value="absent" className="bg-[var(--panel)] text-[var(--text)]">
          Absent
        </option>
      </Select>
    </div>
  );
}
