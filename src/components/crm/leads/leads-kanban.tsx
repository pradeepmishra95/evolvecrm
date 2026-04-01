'use client';

import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { getFilteredLeads } from '@/features/leads/utils/get-filtered-leads';
import LeadScoreBar from '@/components/crm/leads/lead-score-bar';
import {
  formatLeadSource,
  formatLeadStage,
  getLeadNextActionLabel,
  getLeadScore,
  getLeadStageBadgeVariant,
  getLeadStageProgress,
  getLeadTemperature,
  getLeadTemperatureBadgeVariant,
} from '@/lib/lead';
import { useLeadStore } from '@/store/use-lead-store';
import type { LeadStage } from '@/types/lead';

const columns: LeadStage[] = [
  'new',
  'contacted',
  'visit-booked',
  'trial-done',
  'negotiation',
  'converted',
  'lost',
];

const columnMeta: Record<LeadStage, string> = {
  new: 'Fresh enquiries awaiting first response.',
  'follow-up-1': 'First follow-up completed and response has been logged.',
  'follow-up-2': 'Second follow-up in progress with objection handling.',
  'follow-up-3': 'Final follow-up before trial or closure.',
  contacted: 'Leads that have been reached and qualified.',
  'visit-booked': 'Trial or visit scheduled and needs confirmation.',
  'trial-done': 'Trial completed and ready for conversion.',
  negotiation: 'Offer shared, objection handling in progress.',
  enrolled: 'Enrolled members ready for onboarding and welcome.',
  converted: 'Closed-won members ready for onboarding.',
  lost: 'Closed-lost leads that can be re-engaged later.',
};

export function LeadsKanban() {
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
  const totalLeads = Math.max(filteredLeads.length, 1);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="grid min-w-[1200px] grid-cols-7 gap-4">
        {columns.map((column) => {
          const columnLeads = filteredLeads.filter((lead) => lead.stage === column);

          return (
            <div
              key={column}
              className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[var(--shadow-soft)]"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{formatLeadStage(column)}</h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {columnMeta[column]}
                  </p>
                </div>

                <Badge variant={getLeadStageBadgeVariant(column)}>
                  {columnLeads.length}
                </Badge>
              </div>

              <div className="mb-4 space-y-2">
                <div className="h-2 rounded-full bg-white/5">
                  <div
                    className="h-2 rounded-full bg-[var(--primary)]"
                    style={{
                      width: `${Math.max(
                        Math.round((columnLeads.length / totalLeads) * 100),
                        columnLeads.length > 0 ? 8 : 0
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-[var(--muted)]">
                  {Math.round((columnLeads.length / totalLeads) * 100)}% of active pipeline
                </p>
              </div>

              <div className="space-y-3">
                {columnLeads.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--muted)]">
                    No leads
                  </div>
                ) : (
                  columnLeads.map((lead) => (
                    <article
                      key={lead.id}
                      className="rounded-xl border border-[var(--border)] bg-white/[0.03] p-4"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="text-left text-sm font-semibold transition hover:text-[var(--primary)]"
                      >
                        {lead.name}
                      </button>

                      <p className="mt-1 text-xs text-[var(--muted)]">{lead.phone}</p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Badge variant={getLeadTemperatureBadgeVariant(lead)}>
                          {getLeadTemperature(lead)}
                        </Badge>
                        <Badge variant="neutral">{formatLeadSource(lead.source)}</Badge>
                        {lead.assignedTo ? <Badge variant="info">{lead.assignedTo}</Badge> : null}
                      </div>

                      <div className="mt-4">
                        <LeadScoreBar score={getLeadScore(lead)} />
                      </div>

                      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[rgba(212,175,55,0.06)] p-3">
                        <p className="text-xs font-medium uppercase tracking-wide text-[var(--primary)]">
                          Next best action
                        </p>
                        <p className="mt-2 text-sm text-[var(--text)]">
                          {getLeadNextActionLabel(lead.stage)}
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Stage progress {getLeadStageProgress(lead.stage)}%
                        </p>
                      </div>

                      {lead.followUpDate ? (
                        <p className="mt-4 text-xs text-[var(--muted)]">
                          Follow-up: {lead.followUpDate}
                        </p>
                      ) : null}

                      {lead.notes ? (
                        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                          {lead.notes}
                        </p>
                      ) : null}

                      <div className="mt-4">
                        <Select
                          value={lead.stage}
                          onChange={(event) =>
                            void updateLeadAsync({
                              id: lead.id,
                              stage: event.target.value as LeadStage,
                            })
                          }
                        >
                          {columns.map((stage) => (
                            <option
                              key={stage}
                              value={stage}
                              className="bg-[var(--panel)] text-[var(--text)]"
                            >
                              {formatLeadStage(stage)}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default LeadsKanban;
