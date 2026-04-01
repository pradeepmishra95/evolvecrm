import { addMonths, format, isAfter, parseISO } from 'date-fns';
import { getFirebaseBrowserClient } from '@/lib/firebase/client';
import { getRenewalStatusFromExpiryDate } from '@/lib/renewal';
import type { Member } from '@/types/member';
import type { TableInsert, TableRow, TableUpdate } from '@/types/db';
import type { RenewalRecord } from '@/types/renewal';
import type { MemberPlan } from '@/types/member';

function getPlanDurationInMonths(plan: MemberPlan) {
  switch (plan) {
    case 'quarterly':
      return 3;
    case 'half-yearly':
      return 6;
    default:
      return 1;
  }
}

type RenewalRow = TableRow<'renewals'>;
type RenewalInsert = TableInsert<'renewals'>;
type RenewalUpdate = TableUpdate<'renewals'>;
type RenewalMemberLookup = Pick<
  Member,
  'id' | 'name' | 'phone' | 'program' | 'plan' | 'expiryDate'
>;

export interface CreateRenewalInput {
  memberId?: string;
  memberName: string;
  phone: string;
  program: RenewalRecord['program'];
  currentPlan: RenewalRecord['currentPlan'];
  expiryDate: string;
  amount: number;
  renewalStatus?: RenewalRecord['renewalStatus'];
}

export interface UpdateRenewalInput {
  id: string;
  memberId?: string;
  memberName?: string;
  phone?: string;
  program?: RenewalRecord['program'];
  currentPlan?: RenewalRecord['currentPlan'];
  expiryDate?: string;
  amount?: number;
  renewalStatus?: RenewalRecord['renewalStatus'];
}

interface RenewalServiceResult<TData> {
  data: TData;
  error: Error | null;
}

const normalizeRenewalRow = (
  row: RenewalRow,
  members: RenewalMemberLookup[],
  fallback?: Partial<RenewalRecord>
): RenewalRecord => {
  const member = members.find((item) => item.id === row.member_id);
  const expiryDate = row.due_date ?? fallback?.expiryDate ?? '';

  return {
    id: row.id,
    memberId: row.member_id,
    memberName: member?.name ?? fallback?.memberName ?? 'Unknown member',
    phone: member?.phone ?? fallback?.phone ?? '—',
    program: member?.program ?? fallback?.program ?? 'mma',
    currentPlan: member?.plan ?? fallback?.currentPlan ?? 'monthly',
    expiryDate,
    amount: Number(row.amount),
    renewalStatus: getRenewalStatusFromExpiryDate(expiryDate, row.status),
  };
};

const buildCreateRenewalPayload = (input: CreateRenewalInput): RenewalInsert => ({
  member_id: input.memberId!,
  due_date: input.expiryDate,
  status: getRenewalStatusFromExpiryDate(input.expiryDate, input.renewalStatus),
  amount: input.amount,
});

const buildUpdateRenewalPayload = (input: UpdateRenewalInput): RenewalUpdate => {
  const payload: RenewalUpdate = {};
  const nextExpiryDate = input.expiryDate;

  if (input.memberId) {
    payload.member_id = input.memberId;
  }

  if (nextExpiryDate) {
    payload.due_date = nextExpiryDate;
  }

  if (typeof input.amount === 'number') {
    payload.amount = input.amount;
  }

  if (nextExpiryDate) {
    payload.status = getRenewalStatusFromExpiryDate(
      nextExpiryDate,
      input.renewalStatus
    );
  } else if (input.renewalStatus === 'renewed') {
    payload.status = 'renewed';
  }

  return payload;
};

export const renewalsService = {
  create(input: CreateRenewalInput): RenewalRecord {
    return {
      id: `ren_${crypto.randomUUID()}`,
      memberId: input.memberId,
      memberName: input.memberName.trim(),
      phone: input.phone.trim(),
      program: input.program,
      currentPlan: input.currentPlan,
      expiryDate: input.expiryDate,
      amount: input.amount,
      renewalStatus: getRenewalStatusFromExpiryDate(
        input.expiryDate,
        input.renewalStatus
      ),
    };
  },

  update(record: RenewalRecord, input: UpdateRenewalInput): RenewalRecord {
    const nextExpiryDate = input.expiryDate ?? record.expiryDate;

    return {
      ...record,
      memberId: input.memberId ?? record.memberId,
      memberName: input.memberName?.trim() || record.memberName,
      phone: input.phone?.trim() || record.phone,
      program: input.program ?? record.program,
      currentPlan: input.currentPlan ?? record.currentPlan,
      expiryDate: nextExpiryDate,
      amount: input.amount ?? record.amount,
      renewalStatus: getRenewalStatusFromExpiryDate(
        nextExpiryDate,
        input.renewalStatus ?? record.renewalStatus
      ),
    };
  },

  markRenewed(record: RenewalRecord): RenewalRecord {
    const now = new Date();
    const currentExpiry = parseISO(record.expiryDate);
    const renewalBaseDate = isAfter(currentExpiry, now) ? currentExpiry : now;
    const nextExpiryDate = addMonths(
      renewalBaseDate,
      getPlanDurationInMonths(record.currentPlan)
    );

    return {
      ...renewalsService.update(record, {
        id: record.id,
        expiryDate: format(nextExpiryDate, 'yyyy-MM-dd'),
        renewalStatus: 'renewed',
      }),
      renewalStatus: 'renewed',
    };
  },

  async getAllRenewals(
    members: RenewalMemberLookup[],
    fallbackRenewals: RenewalRecord[] = []
  ): Promise<RenewalServiceResult<RenewalRecord[]>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: [],
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('renewals')
      .select('*')
      .order('due_date', { ascending: true });

    if (error) {
      return {
        data: [],
        error: new Error(error.message),
      };
    }

    return {
      data: (((data ?? []) as unknown) as RenewalRow[]).map((row) => {
        const fallbackRenewal = fallbackRenewals.find(
          (renewal) =>
            renewal.id === row.id || renewal.memberId === row.member_id
        );

        return normalizeRenewalRow(row, members, fallbackRenewal);
      }),
      error: null,
    };
  },

  async createRenewal(
    input: CreateRenewalInput,
    members: RenewalMemberLookup[],
    fallbackRenewal?: RenewalRecord
  ): Promise<RenewalServiceResult<RenewalRecord | null>> {
    if (!input.memberId) {
      return {
        data: fallbackRenewal ?? null,
        error: new Error('A valid member_id is required to sync renewals.'),
      };
    }

    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: fallbackRenewal ?? null,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('renewals')
      .insert(buildCreateRenewalPayload(input) as never)
      .select('*')
      .single();

    if (error) {
      return {
        data: fallbackRenewal ?? null,
        error: new Error(error.message),
      };
    }

    return {
      data: data
        ? normalizeRenewalRow(data, members, fallbackRenewal)
        : fallbackRenewal ?? null,
      error: null,
    };
  },

  async updateRenewal(
    record: RenewalRecord,
    input: UpdateRenewalInput,
    members: RenewalMemberLookup[]
  ): Promise<RenewalServiceResult<RenewalRecord | null>> {
    const memberId = input.memberId ?? record.memberId;

    if (!memberId) {
      return {
        data: record,
        error: new Error('A valid member_id is required to sync renewals.'),
      };
    }

    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: record,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('renewals')
      .update(
        buildUpdateRenewalPayload({
          ...input,
          memberId,
          expiryDate: input.expiryDate ?? record.expiryDate,
        }) as never
      )
      .eq('id', record.id)
      .select('*')
      .single();

    if (error) {
      return {
        data: record,
        error: new Error(error.message),
      };
    }

    return {
      data: data ? normalizeRenewalRow(data, members, record) : record,
      error: null,
    };
  },

  async deleteRenewal(id: string): Promise<RenewalServiceResult<boolean>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: false,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { error } = await client.from('renewals').delete().eq('id', id);

    return {
      data: !error,
      error: error ? new Error(error.message) : null,
    };
  },
};
