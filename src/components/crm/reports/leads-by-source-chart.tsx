'use client';

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useLeadStore } from '@/store/use-lead-store';

const COLORS = ['#D4AF37', '#60A5FA', '#22C55E', '#F59E0B', '#EF4444'];

export function LeadsBySourceChart() {
  const leads = useLeadStore((state) => state.leads);
  const hasFetched = useLeadStore((state) => state.hasFetched);
  const dataSource = useLeadStore((state) => state.dataSource);
  const data = analyticsService.getLeadsBySourceMetrics({
    leads,
    leadsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leads by Source</CardTitle>
        <CardDescription>Where your enquiries are coming from.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                contentStyle={{
                  background: '#111827',
                  border: '1px solid #1F2937',
                  borderRadius: '14px',
                  color: '#F8FAFC',
                }}
              />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`${entry.name}-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 grid gap-2">
          {data.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-white/[0.02] px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="capitalize">{item.name}</span>
              </div>
              <span>{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
