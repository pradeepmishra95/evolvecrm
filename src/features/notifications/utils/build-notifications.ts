import { formatDateLabel, formatDateTimeLabel, getDaysFromToday } from '@/lib/date';
import {
  formatLeadSource,
  formatLeadStage,
  getLeadNextActionLabel,
  getLeadTemperature,
} from '@/lib/lead';
import { formatDaysRemaining, getRenewalStatusFromExpiryDate } from '@/lib/renewal';
import { formatCurrency } from '@/lib/utils';
import type { ActivityLogEntry } from '@/types/activity-log';
import type { AttendanceRecord } from '@/types/attendance';
import type { Lead } from '@/types/lead';
import type { Member } from '@/types/member';
import type { NotificationItem } from '@/types/notification';
import type { Payment } from '@/types/payment';
import type { PTClient } from '@/types/pt-client';
import type { RenewalRecord } from '@/types/renewal';

interface BuildNotificationsInput {
  activityLogs: ActivityLogEntry[];
  attendance: AttendanceRecord[];
  leads: Lead[];
  members: Member[];
  payments: Payment[];
  ptClients: PTClient[];
  renewals: RenewalRecord[];
}

const toTimestamp = (value: string, fallbackHour = '09:00:00.000Z') =>
  value.includes('T') ? value : `${value}T${fallbackHour}`;

const getLatestAttendanceDate = (attendance: AttendanceRecord[]) =>
  attendance.length > 0
    ? [...attendance].map((record) => record.date).sort().at(-1) ?? ''
    : '';

const getMemberById = (members: Member[], memberId?: string) =>
  memberId ? members.find((member) => member.id === memberId) : undefined;

function buildRenewalNotifications(
  renewals: RenewalRecord[]
): NotificationItem[] {
  return renewals.flatMap((renewal) => {
    const status = getRenewalStatusFromExpiryDate(
      renewal.expiryDate,
      renewal.renewalStatus
    );

    if (status === 'upcoming' || status === 'renewed') {
      return [];
    }

    const daysRemaining = getDaysFromToday(renewal.expiryDate);
    const timingLabel =
      status === 'overdue'
        ? `${Math.abs(daysRemaining)} day${Math.abs(daysRemaining) === 1 ? '' : 's'} overdue`
        : formatDaysRemaining(daysRemaining);

    return [
      {
        id: `renewal-${status}-${renewal.id}`,
        title:
          status === 'overdue'
            ? `${renewal.memberName} renewal overdue`
            : `${renewal.memberName} renewal due soon`,
        body: `${renewal.currentPlan} plan is ${timingLabel.toLowerCase()}. ${formatCurrency(
          renewal.amount
        )} is at risk in renewals.`,
        category: 'renewals',
        createdAt: toTimestamp(renewal.expiryDate),
        read: false,
        actionLabel: 'Open renewals',
      },
    ];
  });
}

function buildPaymentNotifications(payments: Payment[]): NotificationItem[] {
  return payments.flatMap((payment) => {
    if (payment.status !== 'pending' && payment.status !== 'overdue') {
      return [];
    }

    return [
      {
        id: `payment-${payment.status}-${payment.id}`,
        title:
          payment.status === 'overdue'
            ? `${payment.memberName} payment overdue`
            : `Pending collection from ${payment.memberName}`,
        body: `${formatCurrency(payment.amount)} via ${payment.method.toUpperCase()} is still ${payment.status}. Follow up with ${payment.memberName} to close the payment.`,
        category: 'payments',
        createdAt: toTimestamp(payment.paymentDate, '12:00:00.000Z'),
        read: false,
        actionLabel: 'View payments',
      },
    ];
  });
}

function buildLeadNotifications(leads: Lead[]): NotificationItem[] {
  return leads.flatMap((lead) => {
    if (lead.stage === 'converted' || lead.stage === 'lost') {
      return [];
    }

    const isFollowUpDue = lead.followUpDate
      ? getDaysFromToday(lead.followUpDate) <= 0
      : false;
    const isHotLead = getLeadTemperature(lead) === 'Hot';
    const isConversionReady =
      lead.stage === 'trial-done' || lead.stage === 'negotiation';

    if (!isFollowUpDue && !isHotLead && !isConversionReady) {
      return [];
    }

    const notificationKind = isConversionReady
      ? 'conversion-ready'
      : isFollowUpDue
        ? 'follow-up-due'
        : 'hot';
    const nextAction = getLeadNextActionLabel(lead.stage).toLowerCase();

    return [
      {
        id: `lead-${notificationKind}-${lead.id}`,
        title: isConversionReady
          ? `${lead.name} is ready for conversion`
          : isFollowUpDue
            ? `${lead.name} follow-up is due`
            : `${lead.name} is a hot lead`,
        body: isFollowUpDue
          ? `Follow-up scheduled for ${formatDateLabel(
              lead.followUpDate!
            )} is still pending. ${formatLeadSource(lead.source)} lead is in ${formatLeadStage(
              lead.stage
            )} stage.`
          : `${formatLeadSource(lead.source)} lead is in ${formatLeadStage(
              lead.stage
            )} stage and should ${nextAction}.`,
        category: 'lead-follow-ups',
        createdAt: lead.followUpDate
          ? toTimestamp(lead.followUpDate)
          : lead.updatedAt,
        read: false,
        actionLabel: 'Open leads',
      },
    ];
  });
}

function buildAttendanceNotifications(
  attendance: AttendanceRecord[],
  members: Member[]
): NotificationItem[] {
  const latestAttendanceDate = getLatestAttendanceDate(attendance);

  if (!latestAttendanceDate) {
    return [];
  }

  return attendance
    .filter(
      (record) =>
        record.date === latestAttendanceDate && record.status === 'absent'
    )
    .map((record) => {
      const member = getMemberById(members, record.memberId);

      return {
        id: `attendance-absent-${record.id}`,
        title: `${member?.name ?? 'Member'} marked absent`,
        body: `No check-in was recorded on ${formatDateLabel(
          latestAttendanceDate
        )}. Review attendance follow-up for ${member?.name ?? 'this member'}.`,
        category: 'attendance' as const,
        createdAt: toTimestamp(latestAttendanceDate, '08:00:00.000Z'),
        read: false,
        actionLabel: 'Open attendance',
      };
    });
}

function buildPTNotifications(
  ptClients: PTClient[],
  members: Member[]
): NotificationItem[] {
  return ptClients.flatMap((client) => {
    if (client.status !== 'active' || client.sessionsLeft > 2) {
      return [];
    }

    const member = getMemberById(members, client.memberId);
    const memberName = member?.name ?? 'PT client';
    const sessionsLabel =
      client.sessionsLeft === 0
        ? 'has no sessions left'
        : `has ${client.sessionsLeft} session${client.sessionsLeft === 1 ? '' : 's'} left`;

    return [
      {
        id: `pt-exhaustion-${client.id}`,
        title: `${memberName} ${sessionsLabel}`,
        body: `${client.packageName} with ${client.trainerName} is nearly exhausted.${
          client.nextSessionAt
            ? ` Next session: ${formatDateTimeLabel(client.nextSessionAt)}.`
            : ' Schedule the next PT touchpoint soon.'
        }`,
        category: 'pt',
        createdAt: client.nextSessionAt ?? toTimestamp(client.endDate),
        read: false,
        actionLabel: 'View PT clients',
      },
    ];
  });
}

function buildSystemNotifications(
  activityLogs: ActivityLogEntry[]
): NotificationItem[] {
  return activityLogs
    .filter(
      (entry) => entry.module === 'system' || entry.severity === 'danger'
    )
    .map((entry) => ({
      id: `system-activity-${entry.id}`,
      title: entry.action,
      body: entry.description,
      category: 'system' as const,
      createdAt: entry.timestamp,
      read: false,
      actionLabel: 'Open activity logs',
    }));
}

export function buildDerivedNotifications({
  activityLogs,
  attendance,
  leads,
  members,
  payments,
  ptClients,
  renewals,
}: BuildNotificationsInput): NotificationItem[] {
  const notifications = [
    ...buildRenewalNotifications(renewals),
    ...buildPaymentNotifications(payments),
    ...buildLeadNotifications(leads),
    ...buildAttendanceNotifications(attendance, members),
    ...buildPTNotifications(ptClients, members),
    ...buildSystemNotifications(activityLogs),
  ];

  const dedupedNotifications = new Map<string, NotificationItem>();

  notifications.forEach((notification) => {
    dedupedNotifications.set(notification.id, notification);
  });

  return [...dedupedNotifications.values()].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt)
  );
}

export default buildDerivedNotifications;
