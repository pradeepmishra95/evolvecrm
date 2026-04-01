import { getFirebaseBrowserClient } from '@/lib/firebase/client';
import type { TableInsert, TableRow, TableUpdate } from '@/types/db';
import type { AttendanceRecord, AttendanceStatus } from '@/types/attendance';

export interface MarkAttendanceInput {
  memberId: string;
  date: string;
  status: AttendanceStatus;
}

export interface UpdateAttendanceInput {
  id: string;
  memberId?: string;
  date?: string;
  status?: AttendanceStatus;
}

type AttendanceRow = TableRow<'attendance'>;
type AttendanceInsert = TableInsert<'attendance'>;
type AttendanceUpdate = TableUpdate<'attendance'>;

interface AttendanceServiceResult<TData> {
  data: TData;
  error: Error | null;
}

const normalizeAttendanceRow = (
  row: AttendanceRow,
  fallback?: Partial<AttendanceRecord>
): AttendanceRecord => ({
  id: row.id,
  memberId: row.member_id ?? fallback?.memberId ?? '',
  date: row.date ?? fallback?.date ?? '',
  status: row.status ?? fallback?.status ?? 'present',
});

const buildCreateAttendancePayload = (
  input: MarkAttendanceInput
): AttendanceInsert => ({
  member_id: input.memberId,
  date: input.date,
  status: input.status,
});

const buildUpdateAttendancePayload = (
  input: UpdateAttendanceInput
): AttendanceUpdate => {
  const payload: AttendanceUpdate = {};

  if (input.memberId) {
    payload.member_id = input.memberId;
  }

  if (input.date) {
    payload.date = input.date;
  }

  if (input.status) {
    payload.status = input.status;
  }

  return payload;
};

export const attendanceService = {
  create(input: MarkAttendanceInput): AttendanceRecord {
    return {
      id: `att_${crypto.randomUUID()}`,
      memberId: input.memberId,
      date: input.date,
      status: input.status,
    };
  },

  update(
    record: AttendanceRecord,
    input: UpdateAttendanceInput
  ): AttendanceRecord {
    return {
      ...record,
      memberId: input.memberId ?? record.memberId,
      date: input.date ?? record.date,
      status: input.status ?? record.status,
    };
  },

  async getAllAttendance(): Promise<AttendanceServiceResult<AttendanceRecord[]>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: [],
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('attendance')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      return {
        data: [],
        error: new Error(error.message),
      };
    }

    return {
      data: (((data ?? []) as unknown) as AttendanceRow[]).map((row) =>
        normalizeAttendanceRow(row)
      ),
      error: null,
    };
  },

  async createAttendance(
    input: MarkAttendanceInput,
    fallbackAttendance?: AttendanceRecord
  ): Promise<AttendanceServiceResult<AttendanceRecord | null>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: fallbackAttendance ?? null,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('attendance')
      .insert(buildCreateAttendancePayload(input) as never)
      .select('*')
      .single();

    if (error) {
      return {
        data: fallbackAttendance ?? null,
        error: new Error(error.message),
      };
    }

    return {
      data: data
        ? normalizeAttendanceRow(
            (data as unknown) as AttendanceRow,
            fallbackAttendance
          )
        : fallbackAttendance ?? null,
      error: null,
    };
  },

  async updateAttendance(
    record: AttendanceRecord,
    input: UpdateAttendanceInput
  ): Promise<AttendanceServiceResult<AttendanceRecord | null>> {
    const memberId = input.memberId ?? record.memberId;

    if (!memberId) {
      return {
        data: record,
        error: new Error('A valid member_id is required to sync attendance.'),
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
      .from('attendance')
      .update(buildUpdateAttendancePayload({ ...input, memberId }) as never)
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
      data: data
        ? normalizeAttendanceRow((data as unknown) as AttendanceRow, record)
        : record,
      error: null,
    };
  },

  async deleteAttendance(id: string): Promise<AttendanceServiceResult<boolean>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: false,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { error } = await client.from('attendance').delete().eq('id', id);

    return {
      data: !error,
      error: error ? new Error(error.message) : null,
    };
  },
};
