'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useCallLogStore } from '@/store/use-call-log-store';
import { callDirections, callSources, callStatuses } from '@/types/call-log';
import {
  formatCallDirection,
  formatCallStatus,
  formatCommunicationChannel,
} from '@/lib/communication';

export function CallLogsFilters() {
  const search = useCallLogStore((state) => state.search);
  const statusFilter = useCallLogStore((state) => state.statusFilter);
  const directionFilter = useCallLogStore((state) => state.directionFilter);
  const sourceFilter = useCallLogStore((state) => state.sourceFilter);
  const setSearch = useCallLogStore((state) => state.setSearch);
  const setStatusFilter = useCallLogStore((state) => state.setStatusFilter);
  const setDirectionFilter = useCallLogStore((state) => state.setDirectionFilter);
  const setSourceFilter = useCallLogStore((state) => state.setSourceFilter);

  return (
    <FilterBar className="gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_200px_200px_200px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search contact, phone, staff, or note"
          className="pl-9"
        />
      </div>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as typeof statusFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All statuses
        </option>
        {callStatuses.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatCallStatus(status)}
          </option>
        ))}
      </Select>

      <Select
        value={directionFilter}
        onChange={(event) =>
          setDirectionFilter(event.target.value as typeof directionFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All directions
        </option>
        {callDirections.map((direction) => (
          <option
            key={direction}
            value={direction}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatCallDirection(direction)}
          </option>
        ))}
      </Select>

      <Select
        value={sourceFilter}
        onChange={(event) =>
          setSourceFilter(event.target.value as typeof sourceFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All sources
        </option>
        {callSources.map((source) => (
          <option
            key={source}
            value={source}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatCommunicationChannel(source)}
          </option>
        ))}
      </Select>
    </FilterBar>
  );
}

export default CallLogsFilters;
