import type { MemberProgram } from '@/types/member';

export const inboxSources = ['whatsapp', 'instagram', 'facebook', 'website'] as const;
export type InboxSource = (typeof inboxSources)[number];

export const inboxContactTypes = ['lead', 'member', 'trial'] as const;
export type InboxContactType = (typeof inboxContactTypes)[number];

export const inboxConversationStatuses = [
  'open',
  'follow-up',
  'trial-booked',
  'member-active',
  'converted',
] as const;
export type InboxConversationStatus = (typeof inboxConversationStatuses)[number];

export const inboxMessageDirections = ['inbound', 'outbound'] as const;
export type InboxMessageDirection = (typeof inboxMessageDirections)[number];

export const inboxMessageDeliveryStatuses = [
  'queued',
  'sent',
  'delivered',
  'read',
  'failed',
] as const;
export type InboxMessageDeliveryStatus =
  (typeof inboxMessageDeliveryStatuses)[number];

export interface InboxMessage {
  id: string;
  author: string;
  direction: InboxMessageDirection;
  text: string;
  timestamp: string;
  deliveryStatus?: InboxMessageDeliveryStatus;
  externalMessageId?: string;
}

export interface InboxConversationStat {
  label: string;
  value: string;
}

export interface InboxConversationContext {
  source: InboxSource;
  contactType: InboxContactType;
  status: InboxConversationStatus;
  owner: string;
  program?: MemberProgram;
  tags: string[];
  notes: string;
  stats: InboxConversationStat[];
}

export interface InboxConversation {
  id: string;
  externalThreadId?: string;
  externalContactId?: string;
  leadId?: string;
  memberId?: string;
  trialId?: string;
  contactName: string;
  phone: string;
  preview: string;
  lastMessageAt: string;
  unreadCount: number;
  messages: InboxMessage[];
  context: InboxConversationContext;
}
