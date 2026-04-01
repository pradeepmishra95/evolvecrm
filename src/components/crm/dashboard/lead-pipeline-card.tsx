'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import {
  formatLeadStage,
  getLeadStageBadgeVariant,
} from '@/lib/lead';
import { useLeadStore } from '@/store/use-lead-store';
import type { LeadStage } from '@/types/lead';

const pipelineStages: LeadStage[] = [
  'new',
  'contacted',
  'visit-booked',
  'trial-done',
  'negotiation',
  'converted',
];

export function LeadPipelineCard() {
  const leads = useLeadStore((state) => state.leads);
  const hasFetched = useLeadStore((state) => state.hasFetched);
  const dataSource = useLeadStore((state) => state.dataSource);
  const metrics = analyticsService.getDashboardLeadPipeline({
    leads,
    leadsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Lead Pipeline</CardTitle>
            <CardDescription>
              Track lead flow from first contact to membership conversion.
            </CardDescription>
          </div>

          <Badge variant="default">{metrics.hotLeads} hot</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {pipelineStages.map((stage) => {
          const stageMetric = metrics.stages.find((item) => item.stage === stage);
          const count = stageMetric?.count ?? 0;
          const progress = stageMetric?.progress ?? 0;

          return (
            <div key={stage} className="space-y-2 rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge variant={getLeadStageBadgeVariant(stage)}>
                    {count}
                  </Badge>
                  <span className="text-sm font-medium">{formatLeadStage(stage)}</span>
                </div>
                <span className="text-xs text-[var(--muted)]">{progress}% of pipeline</span>
              </div>

              <div className="h-2 rounded-full bg-white/5">
                <div
                  className="h-2 rounded-full bg-[var(--primary)]"
                  style={{ width: `${Math.max(progress, 8)}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default LeadPipelineCard;
