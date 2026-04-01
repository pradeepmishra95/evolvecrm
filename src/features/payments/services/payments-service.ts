import { getFirebaseBrowserClient } from '@/lib/firebase/client';
import type { TableInsert, TableRow, TableUpdate } from '@/types/db';
import type { Member } from '@/types/member';
import type { Payment, PaymentMethod, PaymentStatus } from '@/types/payment';

export interface CreatePaymentInput {
  memberId?: string;
  memberName: string;
  phone: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
  reference?: string;
  notes?: string;
}

export interface UpdatePaymentInput {
  id: string;
  memberId?: string;
  memberName?: string;
  phone?: string;
  amount?: number;
  method?: PaymentMethod;
  status?: PaymentStatus;
  paymentDate?: string;
  reference?: string;
  notes?: string;
}

type PaymentRow = TableRow<'payments'>;
type PaymentInsert = TableInsert<'payments'>;
type PaymentUpdate = TableUpdate<'payments'>;
type PaymentMemberLookup = Pick<Member, 'id' | 'name' | 'phone'>;

interface PaymentServiceResult<TData> {
  data: TData;
  error: Error | null;
}

type PaymentRowWithUiFields = PaymentRow & {
  payment_date?: string | null;
  reference?: string | null;
  notes?: string | null;
};

const normalizeOptionalValue = (value?: string | null) => {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : undefined;
};

const toPaymentTimestamp = (paymentDate?: string) => {
  if (!paymentDate) {
    return undefined;
  }

  return new Date(`${paymentDate}T00:00:00.000Z`).toISOString();
};

const normalizePaymentRow = (
  row: PaymentRow,
  members: PaymentMemberLookup[],
  fallback?: Partial<Payment>
): Payment => {
  const paymentRow = row as PaymentRowWithUiFields;
  const linkedMember = members.find((member) => member.id === row.member_id);

  return {
    id: row.id,
    memberId: row.member_id,
    memberName:
      linkedMember?.name ?? fallback?.memberName ?? 'Unknown member',
    phone: linkedMember?.phone ?? fallback?.phone ?? '—',
    amount: Number(row.amount),
    method: row.method,
    status: row.status,
    paymentDate:
      paymentRow.payment_date ??
      fallback?.paymentDate ??
      row.created_at.slice(0, 10),
    reference: paymentRow.reference ?? fallback?.reference ?? undefined,
    notes: paymentRow.notes ?? fallback?.notes ?? undefined,
  };
};

const buildCreatePaymentPayload = (input: CreatePaymentInput): PaymentInsert => ({
  member_id: input.memberId!,
  amount: input.amount,
  method: input.method,
  status: input.status,
  ...(toPaymentTimestamp(input.paymentDate)
    ? { created_at: toPaymentTimestamp(input.paymentDate) }
    : {}),
});

const buildUpdatePaymentPayload = (input: UpdatePaymentInput): PaymentUpdate => {
  const payload: PaymentUpdate = {};

  if (input.memberId) {
    payload.member_id = input.memberId;
  }

  if (typeof input.amount === 'number') {
    payload.amount = input.amount;
  }

  if (input.method) {
    payload.method = input.method;
  }

  if (input.status) {
    payload.status = input.status;
  }

  const paymentTimestamp = toPaymentTimestamp(input.paymentDate);
  if (paymentTimestamp) {
    payload.created_at = paymentTimestamp;
  }

  return payload;
};

export const paymentsService = {
  create(input: CreatePaymentInput): Payment {
    return {
      id: `pay_${crypto.randomUUID()}`,
      memberId: input.memberId,
      memberName: input.memberName.trim(),
      phone: input.phone.trim(),
      amount: input.amount,
      method: input.method,
      status: input.status,
      paymentDate: input.paymentDate,
      reference: input.reference?.trim() || undefined,
      notes: input.notes?.trim() || undefined,
    };
  },

  update(payment: Payment, input: UpdatePaymentInput): Payment {
    return {
      ...payment,
      memberId: input.memberId ?? payment.memberId,
      memberName: input.memberName?.trim() || payment.memberName,
      phone: input.phone?.trim() || payment.phone,
      amount: input.amount ?? payment.amount,
      method: input.method ?? payment.method,
      status: input.status ?? payment.status,
      paymentDate: input.paymentDate ?? payment.paymentDate,
      reference: normalizeOptionalValue(input.reference) ?? payment.reference,
      notes: normalizeOptionalValue(input.notes) ?? payment.notes,
    };
  },

  async getAllPayments(
    members: PaymentMemberLookup[]
  ): Promise<PaymentServiceResult<Payment[]>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: [],
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return {
        data: [],
        error: new Error(error.message),
      };
    }

    return {
      data: (((data ?? []) as unknown) as PaymentRow[]).map((row) =>
        normalizePaymentRow(row, members)
      ),
      error: null,
    };
  },

  async createPayment(
    input: CreatePaymentInput,
    members: PaymentMemberLookup[],
    fallbackPayment?: Payment
  ): Promise<PaymentServiceResult<Payment | null>> {
    if (!input.memberId) {
      return {
        data: fallbackPayment ?? null,
        error: new Error('A valid member_id is required to sync payments.'),
      };
    }

    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: fallbackPayment ?? null,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('payments')
      .insert(buildCreatePaymentPayload(input) as never)
      .select('*')
      .single();

    if (error) {
      return {
        data: fallbackPayment ?? null,
        error: new Error(error.message),
      };
    }

    return {
      data: data
        ? normalizePaymentRow(
            (data as unknown) as PaymentRow,
            members,
            fallbackPayment
          )
        : fallbackPayment ?? null,
      error: null,
    };
  },

  async updatePayment(
    payment: Payment,
    input: UpdatePaymentInput,
    members: PaymentMemberLookup[]
  ): Promise<PaymentServiceResult<Payment | null>> {
    const memberId = input.memberId ?? payment.memberId;

    if (!memberId) {
      return {
        data: payment,
        error: new Error('A valid member_id is required to sync payments.'),
      };
    }

    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: payment,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('payments')
      .update(buildUpdatePaymentPayload({ ...input, memberId }) as never)
      .eq('id', payment.id)
      .select('*')
      .single();

    if (error) {
      return {
        data: payment,
        error: new Error(error.message),
      };
    }

    return {
      data: data
        ? normalizePaymentRow((data as unknown) as PaymentRow, members, payment)
        : payment,
      error: null,
    };
  },

  async deletePayment(id: string): Promise<PaymentServiceResult<boolean>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: false,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { error } = await client.from('payments').delete().eq('id', id);

    return {
      data: !error,
      error: error ? new Error(error.message) : null,
    };
  },
};
