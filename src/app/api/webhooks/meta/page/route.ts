import { NextRequest, NextResponse } from 'next/server';
import {
  hasMetaAppSecret,
  isMetaPageWebhookConfigured,
  metaAppSecret,
  metaPageWebhookVerifyToken,
} from '@/lib/integrations/meta/config';
import {
  extractMetaLeadgenEvents,
  normalizeMetaPageMessages,
} from '@/lib/integrations/meta/inbox-normalizer';
import { processMetaLeadgenEvent } from '@/lib/integrations/meta/leadgen';
import { upsertInboundMetaMessage } from '@/lib/integrations/meta/server-repository';
import type { MetaPageWebhookPayload } from '@/lib/integrations/meta/types';
import { verifyMetaSignature } from '@/lib/integrations/meta/verify-signature';

function getWebhookChallenge(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get('hub.mode');
  const token = request.nextUrl.searchParams.get('hub.verify_token');
  const challenge = request.nextUrl.searchParams.get('hub.challenge');

  if (
    mode === 'subscribe' &&
    token &&
    metaPageWebhookVerifyToken &&
    token === metaPageWebhookVerifyToken &&
    challenge
  ) {
    return challenge;
  }

  return null;
}

export async function GET(request: NextRequest) {
  if (!isMetaPageWebhookConfigured()) {
    return NextResponse.json(
      { error: 'META_PAGE_WEBHOOK_VERIFY_TOKEN is not configured.' },
      { status: 503 }
    );
  }

  const challenge = getWebhookChallenge(request);

  if (!challenge) {
    return NextResponse.json({ error: 'Webhook verification failed.' }, { status: 403 });
  }

  return new Response(challenge, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
    },
  });
}

export async function POST(request: NextRequest) {
  if (!hasMetaAppSecret()) {
    return NextResponse.json(
      { error: 'META_APP_SECRET is not configured.' },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signatureHeader = request.headers.get('x-hub-signature-256');

  if (!verifyMetaSignature(rawBody, signatureHeader, metaAppSecret)) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  let payload: MetaPageWebhookPayload;

  try {
    payload = JSON.parse(rawBody) as MetaPageWebhookPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid webhook payload.' }, { status: 400 });
  }

  const inboundMessages = normalizeMetaPageMessages(payload);
  const leadgenEvents = extractMetaLeadgenEvents(payload);

  const messageResults = await Promise.allSettled(
    inboundMessages.map((message) => upsertInboundMetaMessage(message))
  );
  const leadResults = await Promise.allSettled(
    leadgenEvents.map((event) => processMetaLeadgenEvent(event))
  );

  const messageErrors = messageResults.flatMap((result) =>
    result.status === 'fulfilled' && result.value.error
      ? [result.value.error.message]
      : result.status === 'rejected'
        ? [result.reason instanceof Error ? result.reason.message : 'Inbound message failed.']
        : []
  );
  const leadErrors = leadResults.flatMap((result) =>
    result.status === 'fulfilled' && result.value.error
      ? [result.value.error.message]
      : result.status === 'rejected'
        ? [result.reason instanceof Error ? result.reason.message : 'Leadgen sync failed.']
        : []
  );

  if (messageErrors.length > 0 || leadErrors.length > 0) {
    console.error('[meta/page-webhook] processing issues', {
      messageErrors,
      leadErrors,
    });
  }

  return NextResponse.json({
    received: true,
    messagesProcessed: inboundMessages.length,
    leadEventsProcessed: leadgenEvents.length,
    errors: [...messageErrors, ...leadErrors].length,
  });
}
