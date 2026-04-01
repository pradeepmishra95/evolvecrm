import { NextRequest, NextResponse } from 'next/server';
import {
  hasMetaAppSecret,
  isMetaWhatsappWebhookConfigured,
  metaAppSecret,
  metaWhatsappWebhookVerifyToken,
} from '@/lib/integrations/meta/config';
import { normalizeWhatsAppMessages } from '@/lib/integrations/meta/inbox-normalizer';
import { upsertInboundMetaMessage } from '@/lib/integrations/meta/server-repository';
import type { MetaWhatsAppWebhookPayload } from '@/lib/integrations/meta/types';
import { verifyMetaSignature } from '@/lib/integrations/meta/verify-signature';

function getWebhookChallenge(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get('hub.mode');
  const token = request.nextUrl.searchParams.get('hub.verify_token');
  const challenge = request.nextUrl.searchParams.get('hub.challenge');

  if (
    mode === 'subscribe' &&
    token &&
    metaWhatsappWebhookVerifyToken &&
    token === metaWhatsappWebhookVerifyToken &&
    challenge
  ) {
    return challenge;
  }

  return null;
}

export async function GET(request: NextRequest) {
  if (!isMetaWhatsappWebhookConfigured()) {
    return NextResponse.json(
      { error: 'META_WHATSAPP_WEBHOOK_VERIFY_TOKEN is not configured.' },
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

  let payload: MetaWhatsAppWebhookPayload;

  try {
    payload = JSON.parse(rawBody) as MetaWhatsAppWebhookPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid webhook payload.' }, { status: 400 });
  }

  const inboundMessages = normalizeWhatsAppMessages(payload);
  const messageResults = await Promise.allSettled(
    inboundMessages.map((message) => upsertInboundMetaMessage(message))
  );

  const errors = messageResults.flatMap((result) =>
    result.status === 'fulfilled' && result.value.error
      ? [result.value.error.message]
      : result.status === 'rejected'
        ? [result.reason instanceof Error ? result.reason.message : 'Inbound message failed.']
        : []
  );

  if (errors.length > 0) {
    console.error('[meta/whatsapp-webhook] processing issues', errors);
  }

  return NextResponse.json({
    received: true,
    messagesProcessed: inboundMessages.length,
    errors: errors.length,
  });
}
