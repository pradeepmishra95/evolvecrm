'use client';

import { Card, CardContent } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useLeadStore } from '@/store/use-lead-store';
import { useMemberStore } from '@/store/use-member-store';
import { usePaymentStore } from '@/store/use-payment-store';
import { formatCurrency } from '@/lib/utils';

export function ReportStats() {
  const leads = useLeadStore((state) => state.leads);
  const leadsHasFetched = useLeadStore((state) => state.hasFetched);
  const leadsDataSource = useLeadStore((state) => state.dataSource);
  const members = useMemberStore((state) => state.members);
  const membersHasFetched = useMemberStore((state) => state.hasFetched);
  const membersDataSource = useMemberStore((state) => state.dataSource);
  const attendance = useAttendanceStore((state) => state.attendance);
  const payments = usePaymentStore((state) => state.payments);
  const paymentsHasFetched = usePaymentStore((state) => state.hasFetched);
  const paymentsDataSource = usePaymentStore((state) => state.dataSource);
  const overview = analyticsService.getReportsOverview({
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
  });

  const items = [
    {
      label: 'Total Revenue',
      value: formatCurrency(overview.totalRevenue),
    },
    {
      label: 'Lead Conversion Rate',
      value: `${overview.leadConversionRate}%`,
    },
    {
      label: 'Attendance Rate',
      value: `${overview.attendanceRate}%`,
    },
    {
      label: 'Active Members',
      value: overview.activeMembers.toLocaleString('en-IN'),
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">
              {item.value}
            </h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
