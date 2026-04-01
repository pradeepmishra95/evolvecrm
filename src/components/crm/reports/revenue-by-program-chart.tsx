'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useMemberStore } from '@/store/use-member-store';
import { usePaymentStore } from '@/store/use-payment-store';
import { formatCurrency } from '@/lib/utils';

export function RevenueByProgramChart() {
  const members = useMemberStore((state) => state.members);
  const membersHasFetched = useMemberStore((state) => state.hasFetched);
  const membersDataSource = useMemberStore((state) => state.dataSource);
  const payments = usePaymentStore((state) => state.payments);
  const paymentsHasFetched = usePaymentStore((state) => state.hasFetched);
  const paymentsDataSource = usePaymentStore((state) => state.dataSource);
  const revenueByProgram = analyticsService.getRevenueByProgramMetrics({
    members,
    membersMeta: { hasFetched: membersHasFetched, dataSource: membersDataSource },
    payments,
    paymentsMeta: {
      hasFetched: paymentsHasFetched,
      dataSource: paymentsDataSource,
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Program</CardTitle>
        <CardDescription>
          {revenueByProgram.usesMemberPricingFallback
            ? 'Using member pricing fallback until paid program-linked collections are available.'
            : 'Program-wise paid revenue mapped from current member-linked payments.'}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueByProgram.items}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={60}
              />
              <Tooltip
                cursor={{ fill: 'rgba(212,175,55,0.08)' }}
                contentStyle={{
                  background: '#111827',
                  border: '1px solid #1F2937',
                  borderRadius: '14px',
                  color: '#F8FAFC',
                }}
                formatter={(value) => [
                  formatCurrency(typeof value === 'number' ? value : Number(value ?? 0)),
                  'Revenue',
                ]}
              />
              <Bar dataKey="revenue" fill="#D4AF37" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
