'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getFilteredLeads } from '@/features/leads/utils/get-filtered-leads';
import {
  formatLeadStage,
  getLeadStageBadgeVariant,
  getLeadTemperature,
  getLeadTemperatureBadgeVariant,
} from '@/lib/lead';
import { formatCallDirection, formatCallStatus } from '@/lib/communication';
import { formatDateLabel } from '@/lib/date';
import { useCallLogStore } from '@/store/use-call-log-store';
import { useLeadStore } from '@/store/use-lead-store';
import type { CallLog } from '@/types/call-log';
import type { LeadSource } from '@/types/lead';

interface LeadSectionConfig {
  source: LeadSource;
  title: string;
  description: string;
}

const leadSections: LeadSectionConfig[] = [
  {
    source: 'walk-in',
    title: 'Walk-in Leads',
    description: 'Highest priority front-desk enquiries and in-person visits.',
  },
  {
    source: 'instagram',
    title: 'Instagram Leads',
    description: 'Leads created from Instagram forms or manually tagged Instagram enquiries.',
  },
  {
    source: 'facebook',
    title: 'Facebook Leads',
    description: 'Facebook form and page-origin enquiries that reached the CRM lead stage.',
  },
  {
    source: 'whatsapp',
    title: 'WhatsApp Leads',
    description: 'WhatsApp-origin leads that are being tracked in the sales pipeline.',
  },
];

function LeadSourceSection({ source, title, description }: LeadSectionConfig) {
  const leads = useLeadStore((state) => state.leads);
  const search = useLeadStore((state) => state.search);
  const stageFilter = useLeadStore((state) => state.stageFilter);
  const setSelectedLeadId = useLeadStore((state) => state.setSelectedLeadId);

  const filteredLeads = getFilteredLeads({
    leads,
    search,
    stageFilter,
    sourceFilter: 'all',
  }).filter((lead) => lead.source === source);

  return (
    <Card>
      <CardHeader className="border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Badge variant="neutral">{filteredLeads.length} leads</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-4 lg:max-h-[420px] lg:overflow-y-auto">
        {filteredLeads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] p-5 text-center text-sm text-[var(--muted)]">
            No leads in this bucket.
          </div>
        ) : (
          filteredLeads.map((lead) => (
            <button
              key={lead.id}
              type="button"
              onClick={() => setSelectedLeadId(lead.id)}
              className="w-full rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4 text-left transition hover:bg-white/[0.04]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{lead.name}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{lead.phone}</p>
                </div>
                <Badge variant={getLeadTemperatureBadgeVariant(lead)}>
                  {getLeadTemperature(lead)}
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant={getLeadStageBadgeVariant(lead.stage)}>
                  {formatLeadStage(lead.stage)}
                </Badge>
                {lead.assignedTo ? <Badge variant="info">{lead.assignedTo}</Badge> : null}
                {lead.followUpDate ? (
                  <Badge variant="warning">
                    Follow-up {formatDateLabel(lead.followUpDate, 'dd MMM')}
                  </Badge>
                ) : null}
              </div>

              {lead.notes ? (
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{lead.notes}</p>
              ) : null}
            </button>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function matchesCallSearch(callLog: CallLog, search: string) {
  const query = search.trim().toLowerCase();

  if (!query) {
    return true;
  }

  return (
    callLog.contactName.toLowerCase().includes(query) ||
    callLog.phone.includes(query) ||
    (callLog.notes ?? '').toLowerCase().includes(query) ||
    (callLog.assignedStaff ?? '').toLowerCase().includes(query)
  );
}

function CallsLeadSection() {
  const callLogs = useCallLogStore((state) => state.callLogs);
  const search = useLeadStore((state) => state.search);

  const filteredCalls = callLogs
    .filter((callLog) => callLog.direction === 'incoming')
    .filter((callLog) => matchesCallSearch(callLog, search));

  return (
    <Card>
      <CardHeader className="border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Call Enquiries</CardTitle>
            <CardDescription>
              Incoming phone conversations shown separately from digital lead buckets.
            </CardDescription>
          </div>
          <Badge variant="neutral">{filteredCalls.length} calls</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-4 lg:max-h-[420px] lg:overflow-y-auto">
        {filteredCalls.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] p-5 text-center text-sm text-[var(--muted)]">
            No call enquiries in this bucket.
          </div>
        ) : (
          filteredCalls.map((callLog) => (
            <div
              key={callLog.id}
              className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{callLog.contactName}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{callLog.phone}</p>
                </div>
                <Badge variant="info">{formatCallStatus(callLog.status)}</Badge>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="neutral">{formatCallDirection(callLog.direction)}</Badge>
                {callLog.assignedStaff ? (
                  <Badge variant="warning">{callLog.assignedStaff}</Badge>
                ) : null}
                <Badge variant="neutral">
                  {formatDateLabel(callLog.timestamp, 'dd MMM, hh:mm a')}
                </Badge>
              </div>

              {callLog.notes ? (
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {callLog.notes}
                </p>
              ) : null}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function LeadSourceBoard() {
  return (
    <div className="space-y-6">
      <LeadSourceSection {...leadSections[0]} />

      <div className="grid gap-6 xl:grid-cols-2">
        <LeadSourceSection {...leadSections[1]} />
        <LeadSourceSection {...leadSections[2]} />
        <LeadSourceSection {...leadSections[3]} />
        <CallsLeadSection />
      </div>
    </div>
  );
}

export default LeadSourceBoard;
