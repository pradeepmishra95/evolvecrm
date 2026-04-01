import 'server-only';

import type { QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { formatDateLabel } from '@/lib/date';
import { formatLeadSource, formatLeadStage } from '@/lib/lead';
import {
  formatMemberPlan,
  formatMemberProgram,
  formatMemberStatus,
} from '@/lib/member';
import { getFirebaseServerClient } from '@/lib/firebase/server';
import {
  findLeadRecordByPhone,
  findLatestTrialRecordByPhone,
  findMemberRecordByPhone,
} from '@/lib/firebase/crm-repository';
import type { IntegrationEventStatus } from '@/types/db';
import type { MemberProgram } from '@/types/member';
import type {
  InboxContactType,
  InboxConversation,
  InboxConversationStat,
  InboxConversationStatus,
  InboxMessage,
  InboxSource,
} from '@/types/inbox';
import type { NormalizedInboundMessage } from '@/lib/integrations/meta/types';

interface RepositoryResult<TData> {
  data: TData;
  error: Error | null;
}

interface RegisteredIntegrationEvent {
  eventId: string | null;
  isDuplicate: boolean;
}

interface InboxMessageRow {
  id: string;
  conversationId: string;
  source: InboxSource;
  externalMessageId?: string;
  author: string;
  direction: InboxMessage['direction'];
  text: string;
  deliveryStatus: NonNullable<InboxMessage['deliveryStatus']>;
  payload: Record<string, unknown>;
  sentAt: string;
  createdAt: string;
}

interface HydratedConversationRow {
  id: string;
  source: InboxSource;
  externalThreadId: string;
  externalContactId?: string;
  leadId?: string;
  memberId?: string;
  trialId?: string;
  contactName: string;
  phone: string;
  contactType: InboxContactType;
  status: InboxConversationStatus;
  ownerName: string;
  program?: MemberProgram;
  tags: string[];
  notes: string;
  stats: InboxConversationStat[];
  lastMessagePreview: string;
  lastMessageAt: string;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
  messages?: InboxMessageRow[];
}

interface LeadFormMappingRow {
  id: string;
  formId: string;
  formName?: string;
  source: 'instagram' | 'facebook' | 'website' | 'whatsapp' | 'walk-in';
  targetModule: 'lead' | 'trial';
  defaultProgram?: MemberProgram;
  defaultTimeSlot?: string;
  defaultAssignedCoach?: string;
  autoCreateTrial: boolean;
  notes?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface IntegrationEventRow {
  id: string;
  provider: 'meta';
  eventType: string;
  source?: InboxSource;
  externalEventId?: string;
  payload: Record<string, unknown>;
  status: IntegrationEventStatus;
  errorMessage?: string;
  createdAt: string;
  processedAt?: string;
}

type ConversationSnapshot = Pick<
  HydratedConversationRow,
  | 'leadId'
  | 'memberId'
  | 'trialId'
  | 'contactType'
  | 'status'
  | 'ownerName'
  | 'program'
  | 'tags'
  | 'notes'
  | 'stats'
>;

const collections = {
  inboxConversations: 'inbox_conversations',
  inboxMessages: 'inbox_messages',
  integrationEvents: 'integration_events',
  leadFormMappings: 'lead_form_mappings',
} as const;

const toError = (message: string) => new Error(message);

const normalizeString = (value?: string | null) => value?.trim() ?? '';

const sortByDescending = <TItem>(
  items: TItem[],
  getValue: (item: TItem) => string | undefined
) =>
  [...items].sort((left, right) =>
    (getValue(right) ?? '').localeCompare(getValue(left) ?? '')
  );

const resolveServerClient = () => {
  const db = getFirebaseServerClient();

  if (!db) {
    return {
      data: null,
      error: toError(
        'Firebase server credentials are not configured. Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY to enable inbox ingestion.'
      ),
    };
  }

  return {
    data: db,
    error: null,
  };
};

async function getMessagesForConversation(conversationId: string) {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: [] as InboxMessageRow[],
      error: clientResult.error,
    };
  }

  const snapshot = await clientResult.data
    .collection(collections.inboxMessages)
    .where('conversationId', '==', conversationId)
    .get();

  return {
    data: sortByDescending<InboxMessageRow>(
      snapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data() as InboxMessageRow),
      (message) => message.sentAt
    ),
    error: null,
  };
}

async function getConversationById(conversationId: string) {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: null as HydratedConversationRow | null,
      error: clientResult.error,
    };
  }

  const snapshot = await clientResult.data
    .collection(collections.inboxConversations)
    .doc(conversationId)
    .get();

  return {
    data: snapshot.exists ? (snapshot.data() as HydratedConversationRow) : null,
    error: null,
  };
}

async function getConversationByExternalThread(
  source: InboxSource,
  externalThreadId: string
) {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: null as HydratedConversationRow | null,
      error: clientResult.error,
    };
  }

  const snapshot = await clientResult.data
    .collection(collections.inboxConversations)
    .where('source', '==', source)
    .where('externalThreadId', '==', externalThreadId)
    .get();

  return {
    data: (snapshot.docs[0]?.data() as HydratedConversationRow | undefined) ?? null,
    error: null,
  };
}

async function findInboundMessage(
  source: InboxSource,
  externalMessageId: string
) {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: null as InboxMessageRow | null,
      error: clientResult.error,
    };
  }

  const snapshot = await clientResult.data
    .collection(collections.inboxMessages)
    .where('source', '==', source)
    .where('externalMessageId', '==', externalMessageId)
    .get();

  return {
    data: (snapshot.docs[0]?.data() as InboxMessageRow | undefined) ?? null,
    error: null,
  };
}

async function buildConversationSnapshot(
  source: InboxSource,
  phone: string
): Promise<ConversationSnapshot> {
  const normalizedPhone = normalizeString(phone);

  if (!normalizedPhone) {
    return {
      contactType: 'lead',
      status: 'open',
      ownerName: 'Inbox Desk',
      program: undefined,
      tags: [source],
      notes: 'Conversation synced from Meta integration.',
      stats: [],
      leadId: undefined,
      memberId: undefined,
      trialId: undefined,
    };
  }

  const [memberResult, trialResult, leadResult] = await Promise.all([
    findMemberRecordByPhone(normalizedPhone),
    findLatestTrialRecordByPhone(normalizedPhone),
    findLeadRecordByPhone(normalizedPhone),
  ]);

  const member = memberResult.data;
  const trial = trialResult.data;
  const lead = leadResult.data;

  if (member) {
    return {
      contactType: 'member',
      status: 'member-active',
      ownerName: 'Member Desk',
      program: member.program,
      tags: [source, member.plan, member.status],
      notes: 'Linked to an existing member record.',
      stats: [
        { label: 'Program', value: formatMemberProgram(member.program) },
        { label: 'Plan', value: formatMemberPlan(member.plan) },
        { label: 'Status', value: formatMemberStatus(member.status) },
      ],
      leadId: undefined,
      memberId: member.id,
      trialId: undefined,
    };
  }

  if (trial) {
    return {
      contactType: 'trial',
      status: trial.status === 'converted' ? 'converted' : 'trial-booked',
      ownerName: trial.assignedCoach || 'Trials Desk',
      program: trial.program,
      tags: [source, trial.status],
      notes: trial.notes ?? 'Linked to an existing trial booking.',
      stats: [
        { label: 'Program', value: formatMemberProgram(trial.program) },
        { label: 'Trial Date', value: formatDateLabel(trial.trialDate) },
        { label: 'Time Slot', value: trial.timeSlot || 'To be assigned' },
      ],
      leadId: trial.leadId,
      memberId: undefined,
      trialId: trial.id,
    };
  }

  if (lead) {
    return {
      contactType: 'lead',
      status:
        lead.stage === 'converted'
          ? 'converted'
          : lead.stage === 'visit-booked' ||
              lead.stage === 'trial-done' ||
              lead.stage === 'negotiation'
            ? 'trial-booked'
            : lead.stage === 'contacted'
              ? 'follow-up'
              : 'open',
      ownerName: lead.assignedTo || 'Sales Desk',
      program: undefined,
      tags: [lead.source, lead.stage],
      notes: lead.notes ?? 'Linked to an existing lead record.',
      stats: [
        { label: 'Stage', value: formatLeadStage(lead.stage) },
        { label: 'Source', value: formatLeadSource(lead.source) },
      ],
      leadId: lead.id,
      memberId: undefined,
      trialId: undefined,
    };
  }

  return {
    contactType: 'lead',
    status: 'open',
    ownerName: 'Inbox Desk',
    program: undefined,
    tags: [source],
    notes: 'Conversation synced from Meta integration.',
    stats: [],
    leadId: undefined,
    memberId: undefined,
    trialId: undefined,
  };
}

export async function getHydratedInboxConversation(
  conversationId: string
): Promise<RepositoryResult<HydratedConversationRow | null>> {
  const conversationResult = await getConversationById(conversationId);

  if (conversationResult.error || !conversationResult.data) {
    return {
      data: conversationResult.data,
      error: conversationResult.error,
    };
  }

  const messagesResult = await getMessagesForConversation(conversationId);

  return {
    data: {
      ...conversationResult.data,
      messages: messagesResult.data,
    },
    error: messagesResult.error,
  };
}

export async function listHydratedInboxConversations(): Promise<
  RepositoryResult<HydratedConversationRow[]>
> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: [],
      error: clientResult.error,
    };
  }

  const snapshot = await clientResult.data
    .collection(collections.inboxConversations)
    .get();

  const conversations = sortByDescending<HydratedConversationRow>(
    snapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data() as HydratedConversationRow),
    (conversation) => conversation.lastMessageAt
  );

  const hydratedConversations = await Promise.all(
    conversations.map(async (conversation) => {
      const messagesResult = await getMessagesForConversation(conversation.id);

      return {
        ...conversation,
        messages: messagesResult.data,
      };
    })
  );

  return {
    data: hydratedConversations,
    error: null,
  };
}

export async function registerIntegrationEvent(input: {
  eventType: string;
  source?: InboxSource | null;
  externalEventId?: string | null;
  payload: Record<string, unknown>;
}): Promise<RepositoryResult<RegisteredIntegrationEvent>> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: {
        eventId: null,
        isDuplicate: false,
      },
      error: clientResult.error,
    };
  }

  if (input.externalEventId) {
    const duplicateSnapshot = await clientResult.data
      .collection(collections.integrationEvents)
      .where('provider', '==', 'meta')
      .where('eventType', '==', input.eventType)
      .where('externalEventId', '==', input.externalEventId)
      .get();

    if (!duplicateSnapshot.empty) {
      return {
        data: {
          eventId: null,
          isDuplicate: true,
        },
        error: null,
      };
    }
  }

  const eventId = `evt_${crypto.randomUUID()}`;
  const record: IntegrationEventRow = {
    id: eventId,
    provider: 'meta',
    eventType: input.eventType,
    source: input.source ?? undefined,
    externalEventId: normalizeString(input.externalEventId) || undefined,
    payload: input.payload,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  await clientResult.data
    .collection(collections.integrationEvents)
    .doc(eventId)
    .set(record);

  return {
    data: {
      eventId,
      isDuplicate: false,
    },
    error: null,
  };
}

export async function finalizeIntegrationEvent(
  eventId: string,
  status: IntegrationEventStatus,
  errorMessage?: string
): Promise<RepositoryResult<boolean>> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: false,
      error: clientResult.error,
    };
  }

  const docRef = clientResult.data
    .collection(collections.integrationEvents)
    .doc(eventId);
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    return {
      data: false,
      error: toError('Integration event not found.'),
    };
  }

  const existingRecord = snapshot.data() as IntegrationEventRow;
  await docRef.set({
    ...existingRecord,
    status,
    errorMessage: normalizeString(errorMessage) || undefined,
    processedAt: new Date().toISOString(),
  });

  return {
    data: true,
    error: null,
  };
}

export async function getLeadFormMapping(
  formId: string
): Promise<RepositoryResult<LeadFormMappingRow | null>> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: null,
      error: clientResult.error,
    };
  }

  const snapshot = await clientResult.data
    .collection(collections.leadFormMappings)
    .where('formId', '==', formId.trim())
    .where('active', '==', true)
    .get();

  return {
    data: (snapshot.docs[0]?.data() as LeadFormMappingRow | undefined) ?? null,
    error: null,
  };
}

export async function upsertInboundMetaMessage(
  input: NormalizedInboundMessage
): Promise<RepositoryResult<string | null>> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: null,
      error: clientResult.error,
    };
  }

  if (input.externalMessageId) {
    const existingMessageResult = await findInboundMessage(
      input.source,
      input.externalMessageId
    );

    if (existingMessageResult.error) {
      return {
        data: null,
        error: existingMessageResult.error,
      };
    }

    if (existingMessageResult.data) {
      return {
        data: existingMessageResult.data.conversationId,
        error: null,
      };
    }
  }

  const snapshot = await buildConversationSnapshot(input.source, input.phone ?? '');
  const existingConversationResult = await getConversationByExternalThread(
    input.source,
    input.externalThreadId
  );

  if (existingConversationResult.error) {
    return {
      data: null,
      error: existingConversationResult.error,
    };
  }

  const existingConversation = existingConversationResult.data;
  const now = new Date().toISOString();
  const displayName =
    normalizeString(input.contactName) ||
    existingConversation?.contactName ||
    'Meta Contact';

  let conversationId = existingConversation?.id ?? null;
  let nextConversation: HydratedConversationRow;

  if (existingConversation) {
    nextConversation = {
      ...existingConversation,
      externalContactId:
        normalizeString(input.externalContactId) || existingConversation.externalContactId,
      leadId: snapshot.leadId ?? existingConversation.leadId,
      memberId: snapshot.memberId ?? existingConversation.memberId,
      trialId: snapshot.trialId ?? existingConversation.trialId,
      contactName: displayName,
      phone: normalizeString(input.phone) || existingConversation.phone,
      contactType: snapshot.contactType ?? existingConversation.contactType,
      status: snapshot.status ?? existingConversation.status,
      ownerName: snapshot.ownerName ?? existingConversation.ownerName,
      program: snapshot.program ?? existingConversation.program,
      tags: snapshot.tags.length > 0 ? snapshot.tags : existingConversation.tags,
      notes: normalizeString(snapshot.notes) || existingConversation.notes,
      stats: snapshot.stats.length > 0 ? snapshot.stats : existingConversation.stats,
      lastMessagePreview: input.text,
      lastMessageAt: input.sentAt,
      unreadCount: existingConversation.unreadCount + 1,
      updatedAt: now,
    };

    await clientResult.data
      .collection(collections.inboxConversations)
      .doc(existingConversation.id)
      .set(nextConversation);
  } else {
    conversationId = `thread_${crypto.randomUUID()}`;
    nextConversation = {
      id: conversationId,
      source: input.source,
      externalThreadId: input.externalThreadId,
      externalContactId: normalizeString(input.externalContactId) || undefined,
      leadId: snapshot.leadId,
      memberId: snapshot.memberId,
      trialId: snapshot.trialId,
      contactName: displayName,
      phone: normalizeString(input.phone) || '',
      contactType: snapshot.contactType,
      status: snapshot.status,
      ownerName: snapshot.ownerName,
      program: snapshot.program,
      tags: snapshot.tags,
      notes: normalizeString(snapshot.notes),
      stats: snapshot.stats,
      lastMessagePreview: input.text,
      lastMessageAt: input.sentAt,
      unreadCount: 1,
      createdAt: now,
      updatedAt: now,
    };

    await clientResult.data
      .collection(collections.inboxConversations)
      .doc(conversationId)
      .set(nextConversation);
  }

  if (!conversationId) {
    return {
      data: null,
      error: toError('Conversation id could not be resolved for inbound message.'),
    };
  }

  const messageRecord: InboxMessageRow = {
    id: `msg_${crypto.randomUUID()}`,
    conversationId,
    source: input.source,
    externalMessageId: normalizeString(input.externalMessageId) || undefined,
    author: displayName,
    direction: 'inbound',
    text: input.text,
    deliveryStatus: 'delivered',
    payload: (input.rawPayload as Record<string, unknown>) ?? {},
    sentAt: input.sentAt,
    createdAt: now,
  };

  await clientResult.data
    .collection(collections.inboxMessages)
    .doc(messageRecord.id)
    .set(messageRecord);

  return {
    data: conversationId,
    error: null,
  };
}

export async function persistOutboundInboxMessage(input: {
  conversationId: string;
  externalMessageId?: string | null;
  text: string;
  deliveryStatus: NonNullable<InboxMessage['deliveryStatus']>;
  payload?: Record<string, unknown>;
  author?: string;
  sentAt?: string;
}): Promise<RepositoryResult<HydratedConversationRow | null>> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: null,
      error: clientResult.error,
    };
  }

  const conversationResult = await getConversationById(input.conversationId);

  if (conversationResult.error || !conversationResult.data) {
    return {
      data: null,
      error: conversationResult.error ?? toError('Conversation not found.'),
    };
  }

  const conversation = conversationResult.data;
  const sentAt = input.sentAt ?? new Date().toISOString();
  const messageRecord: InboxMessageRow = {
    id: `msg_${crypto.randomUUID()}`,
    conversationId: conversation.id,
    source: conversation.source,
    externalMessageId: normalizeString(input.externalMessageId) || undefined,
    author: normalizeString(input.author) || 'GymCRM Team',
    direction: 'outbound',
    text: input.text,
    deliveryStatus: input.deliveryStatus,
    payload: input.payload ?? {},
    sentAt,
    createdAt: sentAt,
  };

  await clientResult.data
    .collection(collections.inboxMessages)
    .doc(messageRecord.id)
    .set(messageRecord);

  await clientResult.data
    .collection(collections.inboxConversations)
    .doc(conversation.id)
    .set({
      ...conversation,
      lastMessagePreview: input.text,
      lastMessageAt: sentAt,
      updatedAt: new Date().toISOString(),
    });

  return getHydratedInboxConversation(conversation.id);
}

export async function markInboxConversationRead(
  conversationId: string
): Promise<RepositoryResult<boolean>> {
  const clientResult = resolveServerClient();

  if (!clientResult.data) {
    return {
      data: false,
      error: clientResult.error,
    };
  }

  const conversationResult = await getConversationById(conversationId);

  if (conversationResult.error || !conversationResult.data) {
    return {
      data: false,
      error:
        conversationResult.error ?? toError('Conversation could not be found.'),
    };
  }

  await clientResult.data
    .collection(collections.inboxConversations)
    .doc(conversationId)
    .set({
      ...conversationResult.data,
      unreadCount: 0,
      updatedAt: new Date().toISOString(),
    });

  return {
    data: true,
    error: null,
  };
}

export function mapHydratedConversationRowToSnapshot(
  row: HydratedConversationRow
): InboxConversation {
  return {
    id: row.id,
    externalThreadId: row.externalThreadId,
    externalContactId: row.externalContactId,
    leadId: row.leadId,
    memberId: row.memberId,
    trialId: row.trialId,
    contactName: row.contactName,
    phone: row.phone,
    preview: row.lastMessagePreview,
    lastMessageAt: row.lastMessageAt,
    unreadCount: row.unreadCount,
    messages: sortByDescending(row.messages ?? [], (message) => message.sentAt)
      .reverse()
      .map((message) => ({
        id: message.id,
        externalMessageId: message.externalMessageId,
        author: message.author,
        direction: message.direction,
        text: message.text,
        timestamp: message.sentAt,
        deliveryStatus: message.deliveryStatus,
      })),
    context: {
      source: row.source,
      contactType: row.contactType,
      status: row.status,
      owner: row.ownerName,
      program: row.program,
      tags: row.tags,
      notes: row.notes,
      stats: row.stats,
    },
  };
}

export { resolveServerClient };
