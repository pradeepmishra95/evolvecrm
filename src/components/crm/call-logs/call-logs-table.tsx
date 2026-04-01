'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFilteredCallLogs } from '@/features/call-logs/utils/get-filtered-call-logs';
import {
  formatCallDirection,
  formatCallDuration,
  formatCallStatus,
  formatCommunicationChannel,
  getCallDirectionBadgeVariant,
  getCallStatusBadgeVariant,
  getCommunicationChannelBadgeVariant,
} from '@/lib/communication';
import { formatDateTimeLabel } from '@/lib/date';
import { useCallLogStore } from '@/store/use-call-log-store';
import { callStatuses } from '@/types/call-log';
import type { CallStatus } from '@/types/call-log';

export function CallLogsTable() {
  const callLogs = useCallLogStore((state) => state.callLogs);
  const search = useCallLogStore((state) => state.search);
  const statusFilter = useCallLogStore((state) => state.statusFilter);
  const directionFilter = useCallLogStore((state) => state.directionFilter);
  const sourceFilter = useCallLogStore((state) => state.sourceFilter);
  const updateCallStatus = useCallLogStore((state) => state.updateCallStatus);

  const filteredCallLogs = getFilteredCallLogs({
    callLogs,
    search,
    statusFilter,
    directionFilter,
    sourceFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[1200px]">
        <TableHeader>
          <TableRow>
            <TableHead>Caller</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Direction</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Assigned Staff</TableHead>
            <TableHead>Timestamp</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredCallLogs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="py-12 text-center text-[var(--muted)]">
                No call logs found.
              </TableCell>
            </TableRow>
          ) : (
            filteredCallLogs.map((callLog) => (
              <TableRow key={callLog.id}>
                <TableCell>
                  <div>
                    <p className="font-medium">{callLog.contactName}</p>
                    {callLog.notes ? (
                      <p className="mt-1 text-xs text-[var(--muted)]">{callLog.notes}</p>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>{callLog.phone}</TableCell>
                <TableCell>
                  <Badge variant={getCallDirectionBadgeVariant(callLog.direction)}>
                    {formatCallDirection(callLog.direction)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getCallStatusBadgeVariant(callLog.status)}>
                    {formatCallStatus(callLog.status)}
                  </Badge>
                </TableCell>
                <TableCell>{formatCallDuration(callLog.durationSeconds)}</TableCell>
                <TableCell>{callLog.assignedStaff}</TableCell>
                <TableCell>{formatDateTimeLabel(callLog.timestamp)}</TableCell>
                <TableCell>
                  {callLog.source ? (
                    <Badge variant={getCommunicationChannelBadgeVariant(callLog.source)}>
                      {formatCommunicationChannel(callLog.source)}
                    </Badge>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="min-w-[190px]">
                  <Select
                    value={callLog.status}
                    onChange={(event) =>
                      updateCallStatus({
                        id: callLog.id,
                        status: event.target.value as CallStatus,
                      })
                    }
                  >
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
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </DataTableCard>
  );
}

export default CallLogsTable;
