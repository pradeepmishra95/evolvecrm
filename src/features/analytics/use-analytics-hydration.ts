'use client';

import { useEffect } from 'react';
import { useActivityLogStore } from '@/store/use-activity-log-store';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useLeadStore } from '@/store/use-lead-store';
import { useMemberStore } from '@/store/use-member-store';
import { usePaymentStore } from '@/store/use-payment-store';
import { usePTClientStore } from '@/store/use-pt-client-store';
import { useRenewalStore } from '@/store/use-renewal-store';

export function useAnalyticsHydration() {
  const fetchActivityLogs = useActivityLogStore((state) => state.fetchActivityLogs);
  const activityLogsHasFetched = useActivityLogStore((state) => state.hasFetched);
  const fetchAttendance = useAttendanceStore((state) => state.fetchAttendance);
  const attendanceHasFetched = useAttendanceStore((state) => state.hasFetched);
  const fetchLeads = useLeadStore((state) => state.fetchLeads);
  const leadsHasFetched = useLeadStore((state) => state.hasFetched);
  const fetchMembers = useMemberStore((state) => state.fetchMembers);
  const membersHasFetched = useMemberStore((state) => state.hasFetched);
  const fetchPayments = usePaymentStore((state) => state.fetchPayments);
  const paymentsHasFetched = usePaymentStore((state) => state.hasFetched);
  const fetchRenewals = useRenewalStore((state) => state.fetchRenewals);
  const renewalsHasFetched = useRenewalStore((state) => state.hasFetched);
  const fetchPTClients = usePTClientStore((state) => state.fetchPTClients);
  const ptClientsHasFetched = usePTClientStore((state) => state.hasFetched);

  useEffect(() => {
    const hydrate = async () => {
      if (!membersHasFetched) {
        await fetchMembers();
      }

      await Promise.all([
        activityLogsHasFetched ? Promise.resolve() : fetchActivityLogs(),
        attendanceHasFetched ? Promise.resolve() : fetchAttendance(),
        leadsHasFetched ? Promise.resolve() : fetchLeads(),
        paymentsHasFetched ? Promise.resolve() : fetchPayments(),
        renewalsHasFetched ? Promise.resolve() : fetchRenewals(),
        ptClientsHasFetched ? Promise.resolve() : fetchPTClients(),
      ]);
    };

    void hydrate();
  }, [
    activityLogsHasFetched,
    fetchActivityLogs,
    attendanceHasFetched,
    fetchAttendance,
    fetchLeads,
    leadsHasFetched,
    fetchMembers,
    membersHasFetched,
    fetchPTClients,
    ptClientsHasFetched,
    fetchPayments,
    paymentsHasFetched,
    fetchRenewals,
    renewalsHasFetched,
  ]);
}
