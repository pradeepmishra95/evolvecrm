'use client';

import { useEffect } from 'react';
import { ActivityLogsFilters } from '@/components/crm/activity-logs/activity-logs-filters';
import { ActivityLogsPageHeader } from '@/components/crm/activity-logs/activity-logs-page-header';
import { ActivityLogsStats } from '@/components/crm/activity-logs/activity-logs-stats';
import { ActivityLogsTable } from '@/components/crm/activity-logs/activity-logs-table';
import { useActivityLogStore } from '@/store/use-activity-log-store';

export default function ActivityLogsPage() {
  const fetchActivityLogs = useActivityLogStore((state) => state.fetchActivityLogs);
  const hasFetched = useActivityLogStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchActivityLogs();
  }, [fetchActivityLogs, hasFetched]);

  return (
    <section className="space-y-6">
      <ActivityLogsPageHeader />
      <ActivityLogsStats />
      <ActivityLogsFilters />
      <ActivityLogsTable />
    </section>
  );
}
