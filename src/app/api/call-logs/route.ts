import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import {
  createCallLogRecord,
  listCallLogRecords,
  updateCallLogStatusRecord,
} from '@/lib/firebase/crm-repository';
import type { CallDirection, CallSource, CallStatus } from '@/types/call-log';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const result = await listCallLogRecords();

  if (result.error) {
    return NextResponse.json(
      { callLogs: [], error: result.error.message },
      { status: 503 }
    );
  }

  return NextResponse.json({ callLogs: result.data, error: null });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    contactName?: string;
    phone?: string;
    direction?: CallDirection;
    status?: CallStatus;
    durationSeconds?: number;
    assignedStaff?: string;
    timestamp?: string;
    source?: CallSource;
    notes?: string;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (
    !payload.contactName?.trim() ||
    !payload.phone?.trim() ||
    !payload.direction ||
    !payload.status ||
    typeof payload.durationSeconds !== 'number' ||
    !payload.assignedStaff?.trim() ||
    !payload.timestamp
  ) {
    return NextResponse.json(
      {
        error:
          'Contact, phone, direction, status, duration, assigned staff, and timestamp are required.',
      },
      { status: 400 }
    );
  }

  const result = await createCallLogRecord({
    contactName: payload.contactName,
    phone: payload.phone,
    direction: payload.direction,
    status: payload.status,
    durationSeconds: payload.durationSeconds,
    assignedStaff: payload.assignedStaff,
    timestamp: payload.timestamp,
    source: payload.source,
    notes: payload.notes,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Call log could not be created.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ callLog: result.data, error: null });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: { id?: string; status?: CallStatus };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload.id?.trim() || !payload.status) {
    return NextResponse.json(
      { error: 'Call log id and status are required.' },
      { status: 400 }
    );
  }

  const result = await updateCallLogStatusRecord({
    id: payload.id,
    status: payload.status,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Call log could not be updated.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ callLog: result.data, error: null });
}
