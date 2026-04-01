'use client';

import { useEffect } from 'react';
import { NotificationsFilters } from '@/components/crm/notifications/notifications-filters';
import { NotificationsList } from '@/components/crm/notifications/notifications-list';
import { NotificationsPageHeader } from '@/components/crm/notifications/notifications-page-header';
import { NotificationsStats } from '@/components/crm/notifications/notifications-stats';
import { NotificationsSummary } from '@/components/crm/notifications/notifications-summary';
import { useAnalyticsHydration } from '@/features/analytics/use-analytics-hydration';
import { useActivityLogStore } from '@/store/use-activity-log-store';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useLeadStore } from '@/store/use-lead-store';
import { useMemberStore } from '@/store/use-member-store';
import { useNotificationStore } from '@/store/use-notification-store';
import { usePaymentStore } from '@/store/use-payment-store';
import { usePTClientStore } from '@/store/use-pt-client-store';
import { useRenewalStore } from '@/store/use-renewal-store';

export default function NotificationsPage() {
  useAnalyticsHydration();

  const syncNotificationsFromSources = useNotificationStore(
    (state) => state.syncNotificationsFromSources
  );
  const activityLogs = useActivityLogStore((state) => state.activityLogs);
  const activityLogsHasFetched = useActivityLogStore((state) => state.hasFetched);
  const attendance = useAttendanceStore((state) => state.attendance);
  const attendanceHasFetched = useAttendanceStore((state) => state.hasFetched);
  const leads = useLeadStore((state) => state.leads);
  const leadsHasFetched = useLeadStore((state) => state.hasFetched);
  const members = useMemberStore((state) => state.members);
  const membersHasFetched = useMemberStore((state) => state.hasFetched);
  const payments = usePaymentStore((state) => state.payments);
  const paymentsHasFetched = usePaymentStore((state) => state.hasFetched);
  const ptClients = usePTClientStore((state) => state.clients);
  const ptClientsHasFetched = usePTClientStore((state) => state.hasFetched);
  const renewals = useRenewalStore((state) => state.renewals);
  const renewalsHasFetched = useRenewalStore((state) => state.hasFetched);

  useEffect(() => {
    syncNotificationsFromSources();
  }, [
    activityLogs,
    activityLogsHasFetched,
    attendance,
    attendanceHasFetched,
    leads,
    leadsHasFetched,
    members,
    membersHasFetched,
    payments,
    paymentsHasFetched,
    ptClients,
    ptClientsHasFetched,
    renewals,
    renewalsHasFetched,
    syncNotificationsFromSources,
  ]);

  return (
    <section className="space-y-6">
      <NotificationsPageHeader />
      <NotificationsStats />
      <NotificationsFilters />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <NotificationsList />
        <NotificationsSummary />
      </div>
    </section>
  );
}
