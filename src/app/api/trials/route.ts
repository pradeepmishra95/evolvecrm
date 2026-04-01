import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import {
  createTrialRecord,
  listTrialRecords,
  updateTrialRecord,
} from '@/lib/firebase/crm-repository';
import type { MemberProgram } from '@/types/member';
import type { TrialSource, TrialStatus } from '@/types/trial';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const result = await listTrialRecords();

  if (result.error) {
    return NextResponse.json(
      { trials: [], error: result.error.message },
      { status: 503 }
    );
  }

  return NextResponse.json({ trials: result.data, error: null });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    leadId?: string;
    name?: string;
    phone?: string;
    program?: MemberProgram;
    trialDate?: string;
    timeSlot?: string;
    assignedCoach?: string;
    status?: TrialStatus;
    source?: TrialSource;
    notes?: string;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (
    !payload.name?.trim() ||
    !payload.phone?.trim() ||
    !payload.program ||
    !payload.trialDate ||
    !payload.timeSlot?.trim() ||
    !payload.assignedCoach?.trim() ||
    !payload.source
  ) {
    return NextResponse.json(
      {
        error:
          'Name, phone, program, trial date, time slot, assigned coach, and source are required.',
      },
      { status: 400 }
    );
  }

  const result = await createTrialRecord({
    leadId: payload.leadId,
    name: payload.name,
    phone: payload.phone,
    program: payload.program,
    trialDate: payload.trialDate,
    timeSlot: payload.timeSlot,
    assignedCoach: payload.assignedCoach,
    status: payload.status,
    source: payload.source,
    notes: payload.notes,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Trial could not be created.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ trial: result.data, error: null });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    id?: string;
    program?: MemberProgram;
    trialDate?: string;
    timeSlot?: string;
    assignedCoach?: string;
    status?: TrialStatus;
    source?: TrialSource;
    notes?: string;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload.id?.trim()) {
    return NextResponse.json({ error: 'Trial id is required.' }, { status: 400 });
  }

  const result = await updateTrialRecord({
    id: payload.id,
    program: payload.program,
    trialDate: payload.trialDate,
    timeSlot: payload.timeSlot,
    assignedCoach: payload.assignedCoach,
    status: payload.status,
    source: payload.source,
    notes: payload.notes,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Trial could not be updated.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ trial: result.data, error: null });
}
