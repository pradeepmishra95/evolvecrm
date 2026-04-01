import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import {
  listHydratedInboxConversations,
  mapHydratedConversationRowToSnapshot,
} from '@/lib/integrations/meta/server-repository';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const result = await listHydratedInboxConversations();

  if (result.error) {
    return NextResponse.json(
      {
        conversations: [],
        error: result.error.message,
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    conversations: result.data.map(mapHydratedConversationRowToSnapshot),
  });
}
