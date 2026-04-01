import { mockActivityLogs } from '@/data/mock/activity-logs';
import { mockAttendance } from '@/data/mock/attendance';
import { mockLeads } from '@/data/mock/leads';
import { mockMembers } from '@/data/mock/members';
import { mockPayments } from '@/data/mock/payments';
import { mockPTClients } from '@/data/mock/pt-clients';
import { mockRenewals } from '@/data/mock/renewals';
import {
  buildRevenueSeries,
  filterPaidPayments,
  getLatestDate,
  groupCounts,
  type AnalyticsCollectionMeta,
  resolveMemberForPayment,
  resolveAnalyticsCollection,
  sumBy,
  sumPaymentsForMonth,
} from '@/features/analytics/utils/analytics-mappers';
import { formatRelativeTimeLabel, getDaysFromToday } from '@/lib/date';
import { formatLeadSource, getLeadTemperature } from '@/lib/lead';
import { formatMemberProgram } from '@/lib/member';
import { getRenewalStatusFromExpiryDate } from '@/lib/renewal';
import type { ActivityLogEntry, ActivitySeverity } from '@/types/activity-log';
import type { AttendanceRecord } from '@/types/attendance';
import type { Lead, LeadSource, LeadStage } from '@/types/lead';
import { memberPrograms, type Member } from '@/types/member';
import type { Payment } from '@/types/payment';
import type { PTClient } from '@/types/pt-client';
import type { RenewalRecord, RenewalStatus } from '@/types/renewal';

export interface AnalyticsInput {
  activityLogs?: ActivityLogEntry[];
  activityLogsMeta?: AnalyticsCollectionMeta;
  attendance?: AttendanceRecord[];
  attendanceMeta?: AnalyticsCollectionMeta;
  leads?: Lead[];
  leadsMeta?: AnalyticsCollectionMeta;
  members?: Member[];
  membersMeta?: AnalyticsCollectionMeta;
  payments?: Payment[];
  paymentsMeta?: AnalyticsCollectionMeta;
  ptClients?: PTClient[];
  ptClientsMeta?: AnalyticsCollectionMeta;
  renewals?: RenewalRecord[];
  renewalsMeta?: AnalyticsCollectionMeta;
}

export interface DashboardStatMetric {
  title: string;
  value: number;
  change: string;
  type: 'currency' | 'number' | 'percentage';
}

export interface DashboardRevenuePoint {
  month: string;
  revenue: number;
}

export interface LeadPipelineStageMetric {
  stage: LeadStage;
  count: number;
  progress: number;
}

export interface DashboardLeadPipelineMetrics {
  totalLeads: number;
  hotLeads: number;
  stages: LeadPipelineStageMetric[];
}

export interface DashboardCheckinsRecord {
  id: string;
  memberName: string;
  memberProgram?: Member['program'];
  status: AttendanceRecord['status'];
}

export interface DashboardCheckinsMetrics {
  activeDate: string;
  presentCount: number;
  absentCount: number;
  records: DashboardCheckinsRecord[];
}

export interface DashboardRenewalItem {
  id: string;
  memberName: string;
  currentPlan: RenewalRecord['currentPlan'];
  amount: number;
  expiryDate: string;
  daysRemaining: number;
  renewalStatus: RenewalStatus;
}

export interface DashboardActivityItem {
  id: string;
  title: string;
  description: string;
  time: string;
  tone: ActivitySeverity;
}

export interface RevenueByProgramItem {
  name: string;
  revenue: number;
}

export interface RevenueByProgramMetrics {
  items: RevenueByProgramItem[];
  unmatchedPaidPayments: number;
  usesMemberPricingFallback: boolean;
}

export interface LeadsBySourceItem {
  name: string;
  value: number;
}

export interface LeadConversionMetrics {
  totalLeads: number;
  convertedLeads: number;
  lostLeads: number;
  activePipeline: number;
  conversionRate: number;
}

export interface AttendanceOverview {
  present: number;
  absent: number;
  total: number;
  rate: number;
}

export interface PTTrainerPerformanceItem {
  trainerName: string;
  activeClients: number;
  sessionsLeft: number;
  sessionsConsumed: number;
}

export interface ReportsOverview {
  totalRevenue: number;
  activeMembers: number;
  attendanceRate: number;
  leadConversionRate: number;
  usesPaymentRevenueFallback: boolean;
}

interface ResolvedAnalyticsInput {
  activityLogs: ActivityLogEntry[];
  attendance: AttendanceRecord[];
  leads: Lead[];
  members: Member[];
  payments: Payment[];
  ptClients: PTClient[];
  renewals: RenewalRecord[];
}

const dashboardPipelineStages: LeadStage[] = [
  'new',
  'contacted',
  'visit-booked',
  'trial-done',
  'negotiation',
  'converted',
];

function resolveAnalyticsInput(input: AnalyticsInput): ResolvedAnalyticsInput {
  return {
    activityLogs: resolveAnalyticsCollection(
      input.activityLogs,
      mockActivityLogs,
      input.activityLogsMeta
    ),
    attendance: resolveAnalyticsCollection(
      input.attendance,
      mockAttendance,
      input.attendanceMeta
    ),
    leads: resolveAnalyticsCollection(input.leads, mockLeads, input.leadsMeta),
    members: resolveAnalyticsCollection(
      input.members,
      mockMembers,
      input.membersMeta
    ),
    payments: resolveAnalyticsCollection(
      input.payments,
      mockPayments,
      input.paymentsMeta
    ),
    ptClients: resolveAnalyticsCollection(
      input.ptClients,
      mockPTClients,
      input.ptClientsMeta
    ),
    renewals: resolveAnalyticsCollection(
      input.renewals,
      mockRenewals,
      input.renewalsMeta
    ),
  };
}

function getCurrentRenewalStatus(renewal: RenewalRecord): RenewalStatus {
  return getRenewalStatusFromExpiryDate(
    renewal.expiryDate,
    renewal.renewalStatus
  );
}

export const analyticsService = {
  getDashboardStatMetrics(input: AnalyticsInput): DashboardStatMetric[] {
    const sources = resolveAnalyticsInput(input);
    const paidPayments = filterPaidPayments(sources.payments);
    const monthlyRevenue = sumPaymentsForMonth(paidPayments, new Date());
    const activeMembers = sources.members.filter(
      (member) => member.status === 'active'
    ).length;
    const openEnquiries = sources.leads.filter(
      (lead) => lead.stage !== 'converted' && lead.stage !== 'lost'
    ).length;
    const dueRenewals = sources.renewals.filter((renewal) => {
      const status = getCurrentRenewalStatus(renewal);
      return status === 'due' || status === 'overdue';
    }).length;

    return [
      {
        title: 'Monthly Revenue',
        value: monthlyRevenue,
        change: 'Paid this month',
        type: 'currency',
      },
      {
        title: 'Active Members',
        value: activeMembers,
        change: 'Live member base',
        type: 'number',
      },
      {
        title: 'Open Enquiries',
        value: openEnquiries,
        change: 'Non-converted',
        type: 'number',
      },
      {
        title: 'Due Renewals',
        value: dueRenewals,
        change: 'Due + overdue',
        type: 'number',
      },
    ];
  },

  getDashboardRevenueTrend(input: AnalyticsInput): DashboardRevenuePoint[] {
    const sources = resolveAnalyticsInput(input);

    return buildRevenueSeries(filterPaidPayments(sources.payments), 6);
  },

  getDashboardLeadPipeline(input: AnalyticsInput): DashboardLeadPipelineMetrics {
    const sources = resolveAnalyticsInput(input);
    const totalLeads = sources.leads.length;
    const hotLeads = sources.leads.filter(
      (lead) => getLeadTemperature(lead) === 'Hot'
    ).length;

    return {
      totalLeads,
      hotLeads,
      stages: dashboardPipelineStages.map((stage) => {
        const count = sources.leads.filter((lead) => lead.stage === stage).length;

        return {
          stage,
          count,
          progress: totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0,
        };
      }),
    };
  },

  getDashboardTodayCheckins(input: AnalyticsInput): DashboardCheckinsMetrics {
    const sources = resolveAnalyticsInput(input);
    const today = new Date().toISOString().slice(0, 10);
    const activeDate = sources.attendance.some((record) => record.date === today)
      ? today
      : getLatestDate(sources.attendance.map((record) => record.date));

    const records = sources.attendance
      .filter((record) => record.date === activeDate)
      .map((record) => {
        const member = sources.members.find((item) => item.id === record.memberId);

        return {
          id: record.id,
          memberName: member?.name ?? 'Unknown Member',
          memberProgram: member?.program,
          status: record.status,
        };
      });

    const presentCount = records.filter(
      (record) => record.status === 'present'
    ).length;

    return {
      activeDate,
      presentCount,
      absentCount: records.length - presentCount,
      records,
    };
  },

  getDashboardUpcomingRenewals(input: AnalyticsInput): DashboardRenewalItem[] {
    const sources = resolveAnalyticsInput(input);

    return sources.renewals
      .map((renewal) => {
        const renewalStatus = getCurrentRenewalStatus(renewal);
        return {
          id: renewal.id,
          memberName: renewal.memberName,
          currentPlan: renewal.currentPlan,
          amount: renewal.amount,
          expiryDate: renewal.expiryDate,
          daysRemaining: getDaysFromToday(renewal.expiryDate),
          renewalStatus,
        };
      })
      .filter((renewal) => renewal.renewalStatus !== 'renewed')
      .sort((left, right) => left.daysRemaining - right.daysRemaining)
      .slice(0, 4);
  },

  getDashboardActivityFeed(input: AnalyticsInput): DashboardActivityItem[] {
    const sources = resolveAnalyticsInput(input);

    return [...sources.activityLogs]
      .sort((left, right) => right.timestamp.localeCompare(left.timestamp))
      .slice(0, 4)
      .map((activity) => ({
        id: activity.id,
        title: activity.action,
        description: activity.description,
        time: formatRelativeTimeLabel(activity.timestamp),
        tone: activity.severity,
      }));
  },

  getDashboardRecentLeads(input: AnalyticsInput): Lead[] {
    const sources = resolveAnalyticsInput(input);

    return [...sources.leads]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .slice(0, 5);
  },

  getReportsOverview(input: AnalyticsInput): ReportsOverview {
    const sources = resolveAnalyticsInput(input);
    const paidPayments = filterPaidPayments(sources.payments);
    const paidRevenue = sumBy(paidPayments, (payment) => payment.amount);
    const fallbackRevenue = sumBy(
      sources.members.filter((member) => member.status === 'active'),
      (member) => member.price
    );
    const leadConversion = analyticsService.getLeadConversionMetrics(sources);
    const attendanceOverview = analyticsService.getAttendanceOverview(sources);

    return {
      totalRevenue: paidRevenue > 0 ? paidRevenue : fallbackRevenue,
      activeMembers: sources.members.filter((member) => member.status === 'active')
        .length,
      attendanceRate: attendanceOverview.rate,
      leadConversionRate: leadConversion.conversionRate,
      usesPaymentRevenueFallback: paidRevenue === 0 && fallbackRevenue > 0,
    };
  },

  getRevenueByProgramMetrics(input: AnalyticsInput): RevenueByProgramMetrics {
    const sources = resolveAnalyticsInput(input);
    const paidPayments = filterPaidPayments(sources.payments);
    const revenueByProgram = memberPrograms.reduce<Record<string, number>>(
      (accumulator, program) => {
        accumulator[program] = 0;
        return accumulator;
      },
      {}
    );
    let unmatchedPaidPayments = 0;

    paidPayments.forEach((payment) => {
      const member = resolveMemberForPayment(payment, sources.members);

      if (!member) {
        unmatchedPaidPayments += 1;
        return;
      }

      revenueByProgram[member.program] += payment.amount;
    });

    const usesMemberPricingFallback = Object.values(revenueByProgram).every(
      (value) => value === 0
    );

    const fallbackRevenueByProgram = memberPrograms.reduce<Record<string, number>>(
      (accumulator, program) => {
        accumulator[program] = sumBy(
          sources.members.filter((member) => member.program === program),
          (member) => member.price
        );
        return accumulator;
      },
      {}
    );

    const resolvedRevenueByProgram = usesMemberPricingFallback
      ? fallbackRevenueByProgram
      : revenueByProgram;

    return {
      items: memberPrograms.map((program) => ({
        name: formatMemberProgram(program),
        revenue: resolvedRevenueByProgram[program] ?? 0,
      })),
      unmatchedPaidPayments,
      usesMemberPricingFallback,
    };
  },

  getLeadsBySourceMetrics(input: AnalyticsInput): LeadsBySourceItem[] {
    const sources = resolveAnalyticsInput(input);
    const grouped = groupCounts(sources.leads, (lead) => lead.source);
    const displayOrder: LeadSource[] = [
      'instagram',
      'facebook',
      'website',
      'whatsapp',
      'walk-in',
    ];

    return displayOrder
      .map((source) => ({
        name: formatLeadSource(source),
        value: grouped[source] ?? 0,
      }))
      .filter((item, index, items) =>
        items.some((candidate) => candidate.value > 0) ? item.value > 0 : true
      )
      ;
  },

  getLeadConversionMetrics(input: AnalyticsInput): LeadConversionMetrics {
    const sources = resolveAnalyticsInput(input);
    const totalLeads = sources.leads.length;
    const convertedLeads = sources.leads.filter(
      (lead) => lead.stage === 'converted'
    ).length;
    const lostLeads = sources.leads.filter((lead) => lead.stage === 'lost').length;
    const activePipeline = totalLeads - convertedLeads - lostLeads;

    return {
      totalLeads,
      convertedLeads,
      lostLeads,
      activePipeline,
      conversionRate:
        totalLeads === 0 ? 0 : Math.round((convertedLeads / totalLeads) * 100),
    };
  },

  getAttendanceOverview(input: AnalyticsInput): AttendanceOverview {
    const sources = resolveAnalyticsInput(input);
    const present = sources.attendance.filter(
      (record) => record.status === 'present'
    ).length;
    const absent = sources.attendance.filter(
      (record) => record.status === 'absent'
    ).length;
    const total = sources.attendance.length;

    return {
      present,
      absent,
      total,
      rate: total === 0 ? 0 : Math.round((present / total) * 100),
    };
  },

  getPTTrainerPerformance(input: AnalyticsInput): PTTrainerPerformanceItem[] {
    const sources = resolveAnalyticsInput(input);
    const grouped = sources.ptClients.reduce<
      Record<string, PTTrainerPerformanceItem>
    >((accumulator, client) => {
      const trainerName = client.trainerName || 'Unassigned trainer';

      if (!accumulator[trainerName]) {
        accumulator[trainerName] = {
          trainerName,
          activeClients: 0,
          sessionsLeft: 0,
          sessionsConsumed: 0,
        };
      }

      accumulator[trainerName].activeClients +=
        client.status === 'active' ? 1 : 0;
      accumulator[trainerName].sessionsLeft += client.sessionsLeft;
      accumulator[trainerName].sessionsConsumed +=
        client.sessionsTotal - client.sessionsLeft;

      return accumulator;
    }, {});

    return Object.values(grouped).sort((left, right) =>
      right.activeClients - left.activeClients ||
      right.sessionsConsumed - left.sessionsConsumed
    );
  },
};
