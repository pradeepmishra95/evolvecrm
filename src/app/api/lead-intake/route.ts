import { NextRequest, NextResponse } from 'next/server';
import { createLeadRecord } from '@/lib/firebase/crm-repository';

export async function POST(request: NextRequest) {
  let payload: {
    name?: string;
    phone?: string;
    programInterestedIn?: string;
    notes?: string;
    followUpDate?: string;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload.name?.trim() || !payload.phone?.trim()) {
    return NextResponse.json(
      { error: 'Name and phone are required.' },
      { status: 400 }
    );
  }

  const result = await createLeadRecord({
    name: payload.name,
    phone: payload.phone,
    source: 'walk-in',
    stage: 'new',
    programInterestedIn: payload.programInterestedIn,
    notes: payload.notes,
    followUpDate: payload.followUpDate,
    captureMode: 'walk-in',
    intakeChannel: 'walk-in-form',
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Walk-in lead could not be created.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ lead: result.data, error: null });
}
