'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFilteredActivityLogs } from '@/features/activity-logs/utils/get-filtered-activity-logs';
import {
  formatActivityModule,
  formatActivitySeverity,
  getActivitySeverityBadgeVariant,
} from '@/lib/communication';
import { formatDateTimeLabel } from '@/lib/date';
import { useActivityLogStore } from '@/store/use-activity-log-store';

export function ActivityLogsTable() {
  const activityLogs = useActivityLogStore((state) => state.activityLogs);
  const search = useActivityLogStore((state) => state.search);
  const moduleFilter = useActivityLogStore((state) => state.moduleFilter);
  const severityFilter = useActivityLogStore((state) => state.severityFilter);

  const filteredActivityLogs = getFilteredActivityLogs({
    activityLogs,
    search,
    moduleFilter,
    severityFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[980px]">
        <TableHeader>
          <TableRow>
            <TableHead>Actor</TableHead>
            <TableHead>Action</TableHead>
            <TableHead>Module</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Timestamp</TableHead>
            <TableHead>Severity</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredActivityLogs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-12 text-center text-[var(--muted)]">
                No activity logs match the current filters.
              </TableCell>
            </TableRow>
          ) : (
            filteredActivityLogs.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="font-medium">{entry.actor}</TableCell>
                <TableCell>{entry.action}</TableCell>
                <TableCell>{formatActivityModule(entry.module)}</TableCell>
                <TableCell className="max-w-[420px] text-sm text-[var(--muted)]">
                  {entry.description}
                </TableCell>
                <TableCell>{formatDateTimeLabel(entry.timestamp)}</TableCell>
                <TableCell>
                  <Badge variant={getActivitySeverityBadgeVariant(entry.severity)}>
                    {formatActivitySeverity(entry.severity)}
                  </Badge>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </DataTableCard>
  );
}

export default ActivityLogsTable;
