"use client";

import { ActivityFeed } from '@/components/crm/dashboard/activity-feed';
import { LeadPipelineCard } from '@/components/crm/dashboard/lead-pipeline-card';
import { QuickActions } from '@/components/crm/dashboard/quick-actions';
import { RecentLeadsTable } from '@/components/crm/dashboard/recent-leads-table';
import { RevenueChart } from '@/components/crm/dashboard/revenue-chart';
import { StatCard } from '@/components/crm/dashboard/stat-card';
import { TodaysCheckinsPanel } from '@/components/crm/dashboard/todays-checkins-panel';
import { UpcomingRenewalsPanel } from '@/components/crm/dashboard/upcoming-renewals-panel';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useAnalyticsHydration } from '@/features/analytics/use-analytics-hydration';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useLeadStore } from '@/store/use-lead-store';
import { useMemberStore } from '@/store/use-member-store';
import { usePaymentStore } from '@/store/use-payment-store';
import { useRenewalStore } from '@/store/use-renewal-store';

export default function DashboardPage() {
  useAnalyticsHydration();

  const attendance = useAttendanceStore((state) => state.attendance);
  const leads = useLeadStore((state) => state.leads);
  const leadsHasFetched = useLeadStore((state) => state.hasFetched);
  const leadsDataSource = useLeadStore((state) => state.dataSource);
  const members = useMemberStore((state) => state.members);
  const membersHasFetched = useMemberStore((state) => state.hasFetched);
  const membersDataSource = useMemberStore((state) => state.dataSource);
  const payments = usePaymentStore((state) => state.payments);
  const paymentsHasFetched = usePaymentStore((state) => state.hasFetched);
  const paymentsDataSource = usePaymentStore((state) => state.dataSource);
  const renewals = useRenewalStore((state) => state.renewals);
  const renewalsHasFetched = useRenewalStore((state) => state.hasFetched);
  const renewalsDataSource = useRenewalStore((state) => state.dataSource);
  const dashboardStats = analyticsService.getDashboardStatMetrics({
    attendance,
    attendanceMeta: { hasFetched: true, dataSource: 'mock' },
    leads,
    leadsMeta: { hasFetched: leadsHasFetched, dataSource: leadsDataSource },
    members,
    membersMeta: { hasFetched: membersHasFetched, dataSource: membersDataSource },
    payments,
    paymentsMeta: {
      hasFetched: paymentsHasFetched,
      dataSource: paymentsDataSource,
    },
    renewals,
    renewalsMeta: {
      hasFetched: renewalsHasFetched,
      dataSource: renewalsDataSource,
    },
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-[var(--muted)]">
          Track revenue, leads, members, and daily gym operations.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            type={stat.type}
          />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] [&>*]:min-w-0">
        <RevenueChart />
        <QuickActions />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1.15fr)_360px] [&>*]:min-w-0">
        <LeadPipelineCard />
        <TodaysCheckinsPanel />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] [&>*]:min-w-0">
        <UpcomingRenewalsPanel />
        <ActivityFeed />
      </div>

      <RecentLeadsTable />
    </section>
  );
}
