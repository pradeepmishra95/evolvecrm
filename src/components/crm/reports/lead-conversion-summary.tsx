'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { useLeadStore } from '@/store/use-lead-store';

export function LeadConversionSummary() {
  const leads = useLeadStore((state) => state.leads);
  const hasFetched = useLeadStore((state) => state.hasFetched);
  const dataSource = useLeadStore((state) => state.dataSource);
  const metrics = analyticsService.getLeadConversionMetrics({
    leads,
    leadsMeta: { hasFetched, dataSource },
  });

  const items = [
    { label: 'Total Leads', value: metrics.totalLeads },
    { label: 'Converted', value: metrics.convertedLeads },
    { label: 'Lost', value: metrics.lostLeads },
    { label: 'Active Pipeline', value: metrics.activePipeline },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lead Conversion Summary</CardTitle>
        <CardDescription>Current lead funnel performance.</CardDescription>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4"
          >
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h4 className="mt-2 text-2xl font-semibold">
              {item.value.toLocaleString('en-IN')}
            </h4>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
