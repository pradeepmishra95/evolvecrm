'use client';

import { Badge } from '@/components/ui/badge';
import { AddCallLogDialog } from '@/components/crm/call-logs/add-call-log-dialog';
import { useCallLogStore } from '@/store/use-call-log-store';

export function CallLogsPageHeader() {
  const callLogs = useCallLogStore((state) => state.callLogs);
  const callbackPending = callLogs.filter(
    (callLog) => callLog.status === 'callback-pending'
  ).length;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Call Logs</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Track inbound and outbound call outcomes, callback queues, and staff ownership.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant={callbackPending > 0 ? 'warning' : 'success'}>
          {callbackPending} callbacks pending
        </Badge>
        <AddCallLogDialog />
      </div>
    </div>
  );
}

export default CallLogsPageHeader;
