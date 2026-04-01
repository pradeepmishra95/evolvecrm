import type { InboxSource } from '@/types/inbox';
import type { LeadSource } from '@/types/lead';

export type MetaMessagingSource = Extract<
  InboxSource,
  'instagram' | 'facebook' | 'whatsapp'
>;

export interface NormalizedInboundMessage {
  source: MetaMessagingSource;
  externalThreadId: string;
  externalContactId: string;
  externalMessageId?: string;
  contactName: string;
  phone?: string;
  text: string;
  sentAt: string;
  rawPayload: Record<string, unknown>;
}

export interface MetaLeadField {
  name: string;
  values: string[];
}

export interface MetaLeadgenDetails {
  id: string;
  formId: string;
  createdTime: string;
  fieldData: MetaLeadField[];
}

export interface NormalizedLeadgenEvent {
  leadgenId: string;
  formId: string;
  pageId?: string;
  sourceHint: Extract<LeadSource, 'instagram' | 'facebook'>;
  rawPayload: Record<string, unknown>;
}

export interface MetaPageWebhookMessage {
  mid?: string;
  text?: string;
  is_echo?: boolean;
  attachments?: Array<{
    type?: string;
    payload?: Record<string, unknown>;
  }>;
}

export interface MetaPageWebhookMessagingEvent {
  sender?: { id?: string };
  recipient?: { id?: string };
  timestamp?: number;
  message?: MetaPageWebhookMessage;
}

export interface MetaLeadgenWebhookChange {
  field?: string;
  value?: {
    leadgen_id?: string;
    form_id?: string;
    page_id?: string;
    ad_id?: string;
    created_time?: number;
  };
}

export interface MetaPageWebhookEntry {
  id?: string;
  messaging?: MetaPageWebhookMessagingEvent[];
  changes?: MetaLeadgenWebhookChange[];
}

export interface MetaPageWebhookPayload {
  object?: 'page' | 'instagram';
  entry?: MetaPageWebhookEntry[];
}

export interface MetaWhatsAppContact {
  wa_id?: string;
  profile?: {
    name?: string;
  };
}

export interface MetaWhatsAppInboundMessage {
  id?: string;
  from?: string;
  timestamp?: string;
  type?: string;
  text?: {
    body?: string;
  };
  image?: Record<string, unknown>;
  video?: Record<string, unknown>;
  audio?: Record<string, unknown>;
  document?: Record<string, unknown>;
}

export interface MetaWhatsAppValue {
  contacts?: MetaWhatsAppContact[];
  messages?: MetaWhatsAppInboundMessage[];
}

export interface MetaWhatsAppChange {
  field?: string;
  value?: MetaWhatsAppValue;
}

export interface MetaWhatsAppEntry {
  changes?: MetaWhatsAppChange[];
}

export interface MetaWhatsAppWebhookPayload {
  object?: 'whatsapp_business_account';
  entry?: MetaWhatsAppEntry[];
}
