'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import LeadScoreBar from '@/components/crm/leads/lead-score-bar';
import ConvertLeadDialog from './convert-lead-dialog';
import { getFilteredLeads } from '@/features/leads/utils/get-filtered-leads';
import { formatDateLabel, formatDateTimeLabel } from '@/lib/date';
import {
  formatLeadSource,
  formatLeadStage,
  getLeadNextActionLabel,
  getLeadScore,
  getLeadStageBadgeVariant,
  getLeadTemperature,
  getLeadTemperatureBadgeVariant,
} from '@/lib/lead';
import { formatOptionalValue, formatTitleLabel } from '@/lib/utils';
import { useLeadStore } from '@/store/use-lead-store';
import { leadStages } from '@/types/lead';
import type { LeadStage } from '@/types/lead';

export function LeadsTable() {
  const {
    leads,
    search,
    stageFilter,
    sourceFilter,
    updateLeadAsync,
    setSelectedLeadId,
  } = useLeadStore();

  const filteredLeads = getFilteredLeads({
    leads,
    search,
    stageFilter,
    sourceFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[1640px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">No.</TableHead>
            <TableHead>Lead</TableHead>
            <TableHead>Registered On</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Training Type</TableHead>
            <TableHead>Experience</TableHead>
            <TableHead>Tags</TableHead>
            <TableHead>Assigned To</TableHead>
            <TableHead>Follow-up</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead>Update Stage</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredLeads.length === 0 ? (
            <TableRow>
              <TableCell colSpan={14} className="py-12 text-center text-[var(--muted)]">
                No leads found.
              </TableCell>
            </TableRow>
          ) : (
            filteredLeads.map((lead, index) => (
              <TableRow key={lead.id}>
                <TableCell className="text-sm text-[var(--muted)]">
                  {index + 1}
                </TableCell>
                <TableCell>
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadId(lead.id)}
                      className="font-medium transition hover:text-[var(--primary)]"
                    >
                      {lead.name}
                    </button>
                    <p className="mt-1 text-xs text-[var(--muted)]">{lead.phone}</p>
                    {lead.notes ? (
                      <p className="mt-2 max-w-[260px] text-xs leading-5 text-[var(--muted)]">
                        {lead.notes}
                      </p>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="min-w-[180px] text-sm text-[var(--muted)]">
                  {formatDateTimeLabel(lead.createdAt)}
                </TableCell>
                <TableCell className="text-sm text-[var(--muted)]">
                  {formatOptionalValue(lead.age)}
                </TableCell>
                <TableCell className="text-sm text-[var(--muted)]">
                  {formatTitleLabel(lead.gender)}
                </TableCell>
                <TableCell className="min-w-[140px] text-sm text-[var(--muted)]">
                  {formatTitleLabel(lead.trainingType)}
                </TableCell>
                <TableCell className="text-sm text-[var(--muted)]">
                  {formatTitleLabel(lead.experience)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={getLeadTemperatureBadgeVariant(lead)}>
                      {getLeadTemperature(lead)}
                    </Badge>
                    <Badge variant="neutral">{formatLeadSource(lead.source)}</Badge>
                  </div>
                </TableCell>
                <TableCell>{lead.assignedTo ?? '—'}</TableCell>
                <TableCell>
                  <div>
                    <p>{lead.followUpDate ? formatDateLabel(lead.followUpDate) : '—'}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {getLeadNextActionLabel(lead.stage)}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="min-w-[180px]">
                  <LeadScoreBar score={getLeadScore(lead)} />
                </TableCell>
                <TableCell>
                  <Badge variant={getLeadStageBadgeVariant(lead.stage)}>
                    {formatLeadStage(lead.stage)}
                  </Badge>
                </TableCell>
                <TableCell className="min-w-[180px]">
                  <Select
                    value={lead.stage}
                    onChange={(event) =>
                      void updateLeadAsync({
                        id: lead.id,
                        stage: event.target.value as LeadStage,
                      })
                    }
                  >
                    {leadStages.map((stage) => (
                      <option
                        key={stage}
                        value={stage}
                        className="bg-[var(--panel)] text-[var(--text)]"
                      >
                        {formatLeadStage(stage)}
                      </option>
                    ))}
                  </Select>
                </TableCell>

                <TableCell className="min-w-[160px]">
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost" onClick={() => setSelectedLeadId(lead.id)}>
                      View
                    </Button>
                    <ConvertLeadDialog lead={lead} />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </DataTableCard>
  );
}

export default LeadsTable;
