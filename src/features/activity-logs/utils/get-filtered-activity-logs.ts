import type { ActivityLogEntry, ActivityModule, ActivitySeverity } from '@/types/activity-log';

interface GetFilteredActivityLogsInput {
  activityLogs: ActivityLogEntry[];
  search: string;
  moduleFilter: 'all' | ActivityModule;
  severityFilter: 'all' | ActivitySeverity;
}

export function getFilteredActivityLogs({
  activityLogs,
  search,
  moduleFilter,
  severityFilter,
}: GetFilteredActivityLogsInput) {
  const query = search.trim().toLowerCase();

  return activityLogs.filter((entry) => {
    const matchesModule = moduleFilter === 'all' || entry.module === moduleFilter;
    const matchesSeverity =
      severityFilter === 'all' || entry.severity === severityFilter;
    const matchesSearch =
      !query ||
      entry.actor.toLowerCase().includes(query) ||
      entry.action.toLowerCase().includes(query) ||
      entry.description.toLowerCase().includes(query);

    return matchesModule && matchesSeverity && matchesSearch;
  });
}

export default getFilteredActivityLogs;
