'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { formatDateLabel } from '@/lib/date';
import {
  formatLeadSource,
  formatLeadStage,
  getLeadScore,
  getLeadStageBadgeVariant,
  getLeadTemperature,
  getLeadTemperatureBadgeVariant,
} from '@/lib/lead';
import { useLeadStore } from '@/store/use-lead-store';

export function RecentLeadsTable() {
  const leads = useLeadStore((state) => state.leads);
  const hasFetched = useLeadStore((state) => state.hasFetched);
  const dataSource = useLeadStore((state) => state.dataSource);
  const recentLeads = analyticsService.getDashboardRecentLeads({
    leads,
    leadsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Leads</CardTitle>
        <CardDescription>
          Recently updated enquiries with score and current conversion status.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow>
              <TableHead>Lead</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Assigned</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead>Follow-up</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {recentLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[var(--muted)]">
                  No recent leads are available.
                </TableCell>
              </TableRow>
            ) : (
              recentLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{lead.name}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">{lead.phone}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="neutral">{formatLeadSource(lead.source)}</Badge>
                      <Badge variant={getLeadTemperatureBadgeVariant(lead)}>
                        {getLeadTemperature(lead)}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>{lead.assignedTo ?? '—'}</TableCell>
                  <TableCell>{getLeadScore(lead)}</TableCell>
                  <TableCell>
                    <Badge variant={getLeadStageBadgeVariant(lead.stage)}>
                      {formatLeadStage(lead.stage)}
                    </Badge>
                  </TableCell>
                  <TableCell>{lead.followUpDate ? formatDateLabel(lead.followUpDate) : '—'}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
