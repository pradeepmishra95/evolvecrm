'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useActivityLogStore } from '@/store/use-activity-log-store';
import { activityModules, activitySeverities } from '@/types/activity-log';
import { formatActivityModule, formatActivitySeverity } from '@/lib/communication';

export function ActivityLogsFilters() {
  const search = useActivityLogStore((state) => state.search);
  const moduleFilter = useActivityLogStore((state) => state.moduleFilter);
  const severityFilter = useActivityLogStore((state) => state.severityFilter);
  const setSearch = useActivityLogStore((state) => state.setSearch);
  const setModuleFilter = useActivityLogStore((state) => state.setModuleFilter);
  const setSeverityFilter = useActivityLogStore((state) => state.setSeverityFilter);

  return (
    <FilterBar className="gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_200px_200px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search actor, action, or description"
          className="pl-9"
        />
      </div>

      <Select
        value={moduleFilter}
        onChange={(event) =>
          setModuleFilter(event.target.value as typeof moduleFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All modules
        </option>
        {activityModules.map((module) => (
          <option
            key={module}
            value={module}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatActivityModule(module)}
          </option>
        ))}
      </Select>

      <Select
        value={severityFilter}
        onChange={(event) =>
          setSeverityFilter(event.target.value as typeof severityFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All severities
        </option>
        {activitySeverities.map((severity) => (
          <option
            key={severity}
            value={severity}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatActivitySeverity(severity)}
          </option>
        ))}
      </Select>
    </FilterBar>
  );
}

export default ActivityLogsFilters;
