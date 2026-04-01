'use client';

import { useEffect } from 'react';
import { CallLogsFilters } from '@/components/crm/call-logs/call-logs-filters';
import { CallLogsPageHeader } from '@/components/crm/call-logs/call-logs-page-header';
import { CallLogsStats } from '@/components/crm/call-logs/call-logs-stats';
import { CallLogsTable } from '@/components/crm/call-logs/call-logs-table';
import { useCallLogStore } from '@/store/use-call-log-store';

export default function CallLogsPage() {
  const fetchCallLogs = useCallLogStore((state) => state.fetchCallLogs);
  const hasFetched = useCallLogStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchCallLogs();
  }, [fetchCallLogs, hasFetched]);

  return (
    <section className="space-y-6">
      <CallLogsPageHeader />
      <CallLogsStats />
      <CallLogsFilters />
      <CallLogsTable />
    </section>
  );
}
