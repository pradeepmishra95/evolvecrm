import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import {
  sendMetaPageTextMessage,
  sendMetaWhatsAppTextMessage,
} from '@/lib/integrations/meta/graph-api';
import {
  getHydratedInboxConversation,
  mapHydratedConversationRowToSnapshot,
  persistOutboundInboxMessage,
} from '@/lib/integrations/meta/server-repository';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: { conversationId?: string; text?: string };

  try {
    payload = (await request.json()) as { conversationId?: string; text?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const conversationId = payload.conversationId?.trim();
  const text = payload.text?.trim();

  if (!conversationId || !text) {
    return NextResponse.json(
      { error: 'Conversation id and message text are required.' },
      { status: 400 }
    );
  }

  const conversationResult = await getHydratedInboxConversation(conversationId);

  if (conversationResult.error) {
    return NextResponse.json(
      { error: conversationResult.error.message },
      { status: 503 }
    );
  }

  const conversation = conversationResult.data;

  if (!conversation) {
    return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
  }

  let externalMessageId: string | null = null;
  let deliveryStatus: 'sent' | 'failed' = 'sent';
  let transportPayload: Record<string, unknown> = {
    source: conversation.source,
    transport: 'local',
  };
  let transportError: Error | null = null;

  if (conversation.source === 'instagram' || conversation.source === 'facebook') {
    const recipientId = conversation.externalContactId?.trim();

    if (!recipientId) {
      transportError = new Error('External contact id is missing for this thread.');
      deliveryStatus = 'failed';
    } else {
      const sendResult = await sendMetaPageTextMessage(
        conversation.source,
        recipientId,
        text
      );

      transportPayload = {
        source: conversation.source,
        transport: 'meta-page',
      };

      if (sendResult.error) {
        transportError = sendResult.error;
        deliveryStatus = 'failed';
      } else {
        externalMessageId = sendResult.data?.externalMessageId ?? null;
      }
    }
  }

  if (conversation.source === 'whatsapp') {
    const recipientPhone =
      conversation.externalContactId?.trim() || conversation.phone.trim();

    if (!recipientPhone) {
      transportError = new Error('Recipient phone number is missing for this thread.');
      deliveryStatus = 'failed';
    } else {
      const sendResult = await sendMetaWhatsAppTextMessage(recipientPhone, text);

      transportPayload = {
        source: conversation.source,
        transport: 'meta-whatsapp',
        recipientPhone,
      };

      if (sendResult.error) {
        transportError = sendResult.error;
        deliveryStatus = 'failed';
      } else {
        externalMessageId = sendResult.data?.externalMessageId ?? null;
      }
    }
  }

  const persistedResult = await persistOutboundInboxMessage({
    conversationId: conversation.id,
    externalMessageId,
    text,
    deliveryStatus,
    payload: transportError
      ? { ...transportPayload, error: transportError.message }
      : transportPayload,
  });

  if (persistedResult.error) {
    return NextResponse.json(
      {
        error: persistedResult.error.message,
      },
      { status: 503 }
    );
  }

  const mappedConversation = persistedResult.data
    ? mapHydratedConversationRowToSnapshot(persistedResult.data)
    : null;

  if (transportError) {
    return NextResponse.json(
      {
        conversation: mappedConversation,
        error: transportError.message,
        synced: false,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    conversation: mappedConversation,
    error: null,
    synced: true,
  });
}
