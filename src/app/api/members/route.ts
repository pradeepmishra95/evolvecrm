import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME } from '@/features/auth/auth.constants';
import {
  createMemberRecord,
  listMemberRecords,
  updateMemberRecord,
} from '@/lib/firebase/crm-repository';
import type { MemberPlan, MemberProgram, MemberStatus } from '@/types/member';

async function isAuthorized() {
  const cookieStore = await cookies();
  return Boolean(cookieStore.get(AUTH_COOKIE_NAME)?.value);
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const result = await listMemberRecords();

  if (result.error) {
    return NextResponse.json(
      { members: [], error: result.error.message },
      { status: 503 }
    );
  }

  return NextResponse.json({ members: result.data, error: null });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    name?: string;
    phone?: string;
    program?: MemberProgram;
    plan?: MemberPlan;
    price?: number;
    joinDate?: string;
    expiryDate?: string;
    status?: MemberStatus;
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
    !payload.plan ||
    typeof payload.price !== 'number' ||
    !payload.joinDate ||
    !payload.expiryDate
  ) {
    return NextResponse.json(
      {
        error:
          'Name, phone, program, plan, price, join date, and expiry date are required.',
      },
      { status: 400 }
    );
  }

  const result = await createMemberRecord({
    name: payload.name,
    phone: payload.phone,
    program: payload.program,
    plan: payload.plan,
    price: payload.price,
    joinDate: payload.joinDate,
    expiryDate: payload.expiryDate,
    status: payload.status,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Member could not be created.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ member: result.data, error: null });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let payload: {
    id?: string;
    program?: MemberProgram;
    plan?: MemberPlan;
    price?: number;
    joinDate?: string;
    expiryDate?: string;
    status?: MemberStatus;
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload.id?.trim()) {
    return NextResponse.json({ error: 'Member id is required.' }, { status: 400 });
  }

  const result = await updateMemberRecord({
    id: payload.id,
    program: payload.program,
    plan: payload.plan,
    price: payload.price,
    joinDate: payload.joinDate,
    expiryDate: payload.expiryDate,
    status: payload.status,
  });

  if (result.error || !result.data) {
    return NextResponse.json(
      { error: result.error?.message ?? 'Member could not be updated.' },
      { status: 503 }
    );
  }

  return NextResponse.json({ member: result.data, error: null });
}
