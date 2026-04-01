import type { ActivityModule, ActivitySeverity } from '@/types/activity-log';
import type { AutoReplyChannel } from '@/types/auto-reply';
import type { CallDirection, CallSource, CallStatus } from '@/types/call-log';
import type { FeedbackSource, FeedbackStatus } from '@/types/feedback';
import type { InboxContactType, InboxConversationStatus, InboxSource } from '@/types/inbox';
import type { NotificationCategory } from '@/types/notification';

type CRMVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function formatCommunicationChannel(
  value: InboxSource | AutoReplyChannel | CallSource | FeedbackSource
) {
  switch (value) {
    case 'whatsapp':
      return 'WhatsApp';
    case 'instagram':
      return 'Instagram';
    case 'facebook':
      return 'Facebook';
    case 'website':
      return 'Website';
    case 'phone':
      return 'Phone';
    case 'system':
      return 'System';
    case 'google':
      return 'Google';
    case 'trial':
      return 'Trial';
    case 'front-desk':
      return 'Front Desk';
    case 'referral':
      return 'Referral';
    case 'walk-in':
      return 'Walk-in';
    default:
      return value;
  }
}

export function getCommunicationChannelBadgeVariant(
  value: InboxSource | AutoReplyChannel | CallSource | FeedbackSource
): CRMVariant {
  switch (value) {
    case 'whatsapp':
      return 'success';
    case 'instagram':
      return 'info';
    case 'facebook':
      return 'default';
    case 'website':
      return 'neutral';
    case 'phone':
      return 'warning';
    case 'google':
      return 'warning';
    case 'trial':
      return 'info';
    case 'system':
    case 'front-desk':
    case 'referral':
    case 'walk-in':
    default:
      return 'neutral';
  }
}

export function formatInboxConversationStatus(value: InboxConversationStatus) {
  switch (value) {
    case 'follow-up':
      return 'Follow-up';
    case 'trial-booked':
      return 'Trial Booked';
    case 'member-active':
      return 'Member Active';
    case 'converted':
      return 'Converted';
    default:
      return 'Open';
  }
}

export function getInboxConversationStatusBadgeVariant(
  value: InboxConversationStatus
): CRMVariant {
  switch (value) {
    case 'converted':
      return 'success';
    case 'trial-booked':
      return 'info';
    case 'follow-up':
      return 'warning';
    case 'member-active':
      return 'default';
    default:
      return 'neutral';
  }
}

export function formatInboxContactType(value: InboxContactType) {
  switch (value) {
    case 'trial':
      return 'Trial';
    case 'member':
      return 'Member';
    default:
      return 'Lead';
  }
}

export function getInboxContactTypeBadgeVariant(value: InboxContactType): CRMVariant {
  switch (value) {
    case 'member':
      return 'success';
    case 'trial':
      return 'info';
    default:
      return 'neutral';
  }
}

export function formatCallDirection(value: CallDirection) {
  return value === 'incoming' ? 'Incoming' : 'Outgoing';
}

export function getCallDirectionBadgeVariant(value: CallDirection): CRMVariant {
  return value === 'incoming' ? 'info' : 'default';
}

export function formatCallStatus(value: CallStatus) {
  switch (value) {
    case 'callback-pending':
      return 'Callback Pending';
    case 'missed':
      return 'Missed';
    default:
      return 'Answered';
  }
}

export function getCallStatusBadgeVariant(value: CallStatus): CRMVariant {
  switch (value) {
    case 'answered':
      return 'success';
    case 'callback-pending':
      return 'warning';
    default:
      return 'danger';
  }
}

export function formatCallDuration(value: number) {
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

export function formatNotificationCategory(value: NotificationCategory) {
  switch (value) {
    case 'lead-follow-ups':
      return 'Lead Follow-ups';
    case 'pt':
      return 'PT';
    default:
      return value.charAt(0).toUpperCase() + value.slice(1);
  }
}

export function getNotificationCategoryBadgeVariant(
  value: NotificationCategory
): CRMVariant {
  switch (value) {
    case 'renewals':
      return 'warning';
    case 'payments':
      return 'success';
    case 'attendance':
      return 'info';
    case 'pt':
      return 'default';
    case 'system':
      return 'neutral';
    case 'lead-follow-ups':
    default:
      return 'default';
  }
}

export function formatFeedbackStatus(value: FeedbackStatus) {
  switch (value) {
    case 'follow-up':
      return 'Follow-up';
    default:
      return value.charAt(0).toUpperCase() + value.slice(1);
  }
}

export function getFeedbackStatusBadgeVariant(value: FeedbackStatus): CRMVariant {
  switch (value) {
    case 'resolved':
      return 'success';
    case 'follow-up':
      return 'warning';
    case 'reviewed':
      return 'info';
    default:
      return 'neutral';
  }
}

export function getFeedbackRatingBadgeVariant(value: number): CRMVariant {
  if (value >= 4.5) return 'success';
  if (value >= 3) return 'warning';
  return 'danger';
}

export function formatActivityModule(value: ActivityModule) {
  switch (value) {
    case 'pt':
    case 'pt-clients':
      return 'PT';
    case 'attendance':
      return 'Attendance';
    case 'dashboard':
      return 'Dashboard';
    case 'reports':
      return 'Reports';
    case 'renewals':
      return 'Renewals';
    case 'batches':
      return 'Batches';
    default:
      return value
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
  }
}

export function formatActivitySeverity(value: ActivitySeverity) {
  switch (value) {
    case 'info':
      return 'Info';
    case 'success':
      return 'Success';
    case 'warning':
      return 'Warning';
    default:
      return 'Critical';
  }
}

export function getActivitySeverityBadgeVariant(
  value: ActivitySeverity
): CRMVariant {
  return value;
}
