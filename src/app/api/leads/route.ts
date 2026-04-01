import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import {
  createLeadRecord,
  listLeadRecords,
  updateLeadRecord,
} from '@/lib/firebase/crm-repository';
import type { LeadSource, LeadStage } from '@/types/lead';
import type { LeadCaptureMode, LeadIntakeChannelId } from '@/types/lead-intake';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const result = await listLeadRecords();

  if (result.error) {
    return NextResponse.json({ leads: [], error: result.error.message }, { status: 503 });
  }

  return NextResponse.json({ leads: result.data, error: null });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    name?: string;
    phone?: string;
    source?: LeadSource;
    stage?: LeadStage;
    programInterestedIn?: string;
    followUp1?: string;
    followUp2?: string;
    followUp3?: string;
    assignedTo?: string;
    followUpDate?: string;
    notes?: string;
    captureMode?: LeadCaptureMode;
    intakeChannel?: LeadIntakeChannelId;
    externalFormId?: string;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload.name?.trim() || !payload.phone?.trim() || !payload.source) {
    return NextResponse.json(
      { error: 'Name, phone, and source are required.' },
      { status: 400 }
    );
  }

  const result = await createLeadRecord({
    name: payload.name,
    phone: payload.phone,
    source: payload.source,
    stage: payload.stage,
    programInterestedIn: payload.programInterestedIn,
    followUp1: payload.followUp1,
    followUp2: payload.followUp2,
    followUp3: payload.followUp3,
    assignedTo: payload.assignedTo,
    followUpDate: payload.followUpDate,
    notes: payload.notes,
    captureMode: payload.captureMode,
    intakeChannel: payload.intakeChannel,
    externalFormId: payload.externalFormId,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Lead could not be created.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ lead: result.data, error: null });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    id?: string;
    stage?: LeadStage;
    programInterestedIn?: string;
    followUp1?: string;
    followUp2?: string;
    followUp3?: string;
    assignedTo?: string;
    followUpDate?: string;
    notes?: string;
    captureMode?: LeadCaptureMode;
    intakeChannel?: LeadIntakeChannelId;
    externalFormId?: string;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload.id?.trim()) {
    return NextResponse.json({ error: 'Lead id is required.' }, { status: 400 });
  }

  const result = await updateLeadRecord({
    id: payload.id,
    stage: payload.stage,
    programInterestedIn: payload.programInterestedIn,
    followUp1: payload.followUp1,
    followUp2: payload.followUp2,
    followUp3: payload.followUp3,
    assignedTo: payload.assignedTo,
    followUpDate: payload.followUpDate,
    notes: payload.notes,
    captureMode: payload.captureMode,
    intakeChannel: payload.intakeChannel,
    externalFormId: payload.externalFormId,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Lead could not be updated.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ lead: result.data, error: null });
}
