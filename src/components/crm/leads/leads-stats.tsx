'use client';

import { Card, CardContent } from '@/components/ui/card';
import { getFilteredLeads } from '@/features/leads/utils/get-filtered-leads';
import { getLeadTemperature } from '@/lib/lead';
import { useLeadStore } from '@/store/use-lead-store';

export function LeadsStats() {
  const { leads, search, stageFilter, sourceFilter } = useLeadStore();

  const filtered = getFilteredLeads({ leads, search, stageFilter, sourceFilter });

  const items = [
    { label: 'Total Leads', value: filtered.length },
    {
      label: 'Hot Follow-ups',
      value: filtered.filter((lead) => getLeadTemperature(lead) === 'Hot').length,
    },
    {
      label: 'Trial Ready',
      value: filtered.filter((lead) =>
        lead.stage === 'visit-booked' || lead.stage === 'trial-done'
      ).length,
    },
    {
      label: 'Converted',
      value: filtered.filter((lead) => lead.stage === 'converted').length,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">
              {item.value.toLocaleString('en-IN')}
            </h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default LeadsStats;
