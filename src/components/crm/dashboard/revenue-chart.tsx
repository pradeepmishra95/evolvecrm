"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { formatCurrency } from '@/lib/utils';
import { usePaymentStore } from '@/store/use-payment-store';

export function RevenueChart() {
  const payments = usePaymentStore((state) => state.payments);
  const hasFetched = usePaymentStore((state) => state.hasFetched);
  const dataSource = usePaymentStore((state) => state.dataSource);
  const data = analyticsService.getDashboardRevenueTrend({
    payments,
    paymentsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
        <CardDescription>Paid collections trend for the last 6 months.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.03} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(value: number) => `₹${Math.round(value / 1000)}k`}
                tick={{ fill: '#94A3B8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={56}
              />
              <Tooltip
                cursor={{ stroke: 'rgba(212,175,55,0.35)' }}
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
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#D4AF37"
                strokeWidth={2.5}
                fill="url(#revenueFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
