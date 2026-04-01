import 'server-only';

import { metaInstagramBusinessAccountId } from '@/lib/integrations/meta/config';
import type {
  MetaPageWebhookPayload,
  MetaWhatsAppWebhookPayload,
  NormalizedInboundMessage,
  NormalizedLeadgenEvent,
} from '@/lib/integrations/meta/types';

const buildAttachmentLabel = (type?: string) =>
  `[${type ? type.charAt(0).toUpperCase() + type.slice(1) : 'Attachment'}]`;

const toIsoTimestamp = (value?: number | string) => {
  if (typeof value === 'number') {
    return new Date(value).toISOString();
  }

  if (typeof value === 'string') {
    const numericTimestamp = Number(value);

    if (Number.isFinite(numericTimestamp) && numericTimestamp > 0) {
      return new Date(numericTimestamp * 1000).toISOString();
    }

    const parsedDate = new Date(value);
    if (!Number.isNaN(parsedDate.getTime())) {
      return parsedDate.toISOString();
    }
  }

  return new Date().toISOString();
};

const resolvePageMessagingSource = (
  payloadObject: MetaPageWebhookPayload['object'],
  entryId?: string
) => {
  if (payloadObject === 'instagram') {
    return 'instagram' as const;
  }

  if (entryId && metaInstagramBusinessAccountId && entryId === metaInstagramBusinessAccountId) {
    return 'instagram' as const;
  }

  return 'facebook' as const;
};

const resolveMetaContactName = (source: 'instagram' | 'facebook', id: string) =>
  `${source === 'instagram' ? 'Instagram' : 'Facebook'} Contact ${id.slice(-4)}`;

export function normalizeMetaPageMessages(
  payload: MetaPageWebhookPayload
): NormalizedInboundMessage[] {
  return (payload.entry ?? []).flatMap((entry) => {
    const source = resolvePageMessagingSource(payload.object, entry.id);

    return (entry.messaging ?? []).flatMap((event) => {
      if (event.message?.is_echo) {
        return [];
      }

      const senderId = event.sender?.id?.trim();
      const messageId = event.message?.mid?.trim();

      if (!senderId || !messageId) {
        return [];
      }

      const text =
        event.message?.text?.trim() ||
        buildAttachmentLabel(event.message?.attachments?.[0]?.type);

      return [
        {
          source,
          externalThreadId: senderId,
          externalContactId: senderId,
          externalMessageId: messageId,
          contactName: resolveMetaContactName(source, senderId),
          text,
          sentAt: toIsoTimestamp(event.timestamp),
          rawPayload: event as Record<string, unknown>,
        },
      ];
    });
  });
}

export function extractMetaLeadgenEvents(
  payload: MetaPageWebhookPayload
): NormalizedLeadgenEvent[] {
  return (payload.entry ?? []).flatMap((entry) =>
    (entry.changes ?? []).flatMap((change) => {
      if (change.field !== 'leadgen' || !change.value?.leadgen_id || !change.value.form_id) {
        return [];
      }

      return [
        {
          leadgenId: change.value.leadgen_id,
          formId: change.value.form_id,
          pageId: change.value.page_id ?? entry.id,
          sourceHint: payload.object === 'instagram' ? 'instagram' : 'facebook',
          rawPayload: {
            entryId: entry.id,
            field: change.field,
            value: change.value,
          },
        },
      ];
    })
  );
}

export function normalizeWhatsAppMessages(
  payload: MetaWhatsAppWebhookPayload
): NormalizedInboundMessage[] {
  return (payload.entry ?? []).flatMap((entry) =>
    (entry.changes ?? []).flatMap((change) => {
      if (change.field !== 'messages' || !change.value?.messages?.length) {
        return [];
      }

      const contacts = change.value.contacts ?? [];

      return change.value.messages.flatMap((message) => {
        const waId = message.from?.trim();
        const messageId = message.id?.trim();

        if (!waId || !messageId) {
          return [];
        }

        const matchedContact = contacts.find((contact) => contact.wa_id === waId);
        const contactName =
          matchedContact?.profile?.name?.trim() || `WhatsApp Contact ${waId.slice(-4)}`;

        const text =
          message.text?.body?.trim() ||
          buildAttachmentLabel(message.type);

        return [
          {
            source: 'whatsapp',
            externalThreadId: waId,
            externalContactId: waId,
            externalMessageId: messageId,
            contactName,
            phone: waId,
            text,
            sentAt: toIsoTimestamp(message.timestamp),
            rawPayload: message as Record<string, unknown>,
          },
        ];
      });
    })
  );
}
