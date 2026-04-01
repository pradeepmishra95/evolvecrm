import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import { markInboxConversationRead } from '@/lib/integrations/meta/server-repository';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: { conversationId?: string };

  try {
    payload = (await request.json()) as { conversationId?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const conversationId = payload.conversationId?.trim();

  if (!conversationId) {
    return NextResponse.json(
      { error: 'Conversation id is required.' },
      { status: 400 }
    );
  }

  const result = await markInboxConversationRead(conversationId);

  if (result.error) {
    return NextResponse.json({ error: result.error.message }, { status: 503 });
  }

  return NextResponse.json({ success: true });
}
