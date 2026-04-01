import type { CallDirection, CallLog, CallSource, CallStatus } from '@/types/call-log';

interface GetFilteredCallLogsInput {
  callLogs: CallLog[];
  search: string;
  statusFilter: 'all' | CallStatus;
  directionFilter: 'all' | CallDirection;
  sourceFilter: 'all' | CallSource;
}

export function getFilteredCallLogs({
  callLogs,
  search,
  statusFilter,
  directionFilter,
  sourceFilter,
}: GetFilteredCallLogsInput) {
  const query = search.trim().toLowerCase();

  return callLogs.filter((callLog) => {
    const matchesStatus = statusFilter === 'all' || callLog.status === statusFilter;
    const matchesDirection =
      directionFilter === 'all' || callLog.direction === directionFilter;
    const matchesSource = sourceFilter === 'all' || callLog.source === sourceFilter;
    const matchesSearch =
      !query ||
      callLog.contactName.toLowerCase().includes(query) ||
      callLog.phone.includes(query) ||
      callLog.assignedStaff.toLowerCase().includes(query) ||
      callLog.notes?.toLowerCase().includes(query);

    return matchesStatus && matchesDirection && matchesSource && matchesSearch;
  });
}

export default getFilteredCallLogs;
