'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useCallLogStore } from '@/store/use-call-log-store';
import { formatCallDuration } from '@/lib/communication';

export function CallLogsStats() {
  const callLogs = useCallLogStore((state) => state.callLogs);

  const answered = callLogs.filter((callLog) => callLog.status === 'answered').length;
  const missed = callLogs.filter((callLog) => callLog.status === 'missed').length;
  const callbackPending = callLogs.filter(
    (callLog) => callLog.status === 'callback-pending'
  ).length;
  const talkTime = callLogs.reduce(
    (sum, callLog) => sum + callLog.durationSeconds,
    0
  );

  const items = [
    { label: 'Total Calls', value: callLogs.length.toLocaleString('en-IN') },
    { label: 'Answered', value: answered.toLocaleString('en-IN') },
    { label: 'Missed', value: missed.toLocaleString('en-IN') },
    { label: 'Total Talk Time', value: formatCallDuration(talkTime) },
    { label: 'Callback Pending', value: callbackPending.toLocaleString('en-IN') },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default CallLogsStats;
