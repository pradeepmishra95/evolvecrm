import { getFirebaseBrowserClient } from '@/lib/firebase/client';
import type { TableInsert, TableRow, TableUpdate } from '@/types/db';
import type { Member } from '@/types/member';
import type { PTClient } from '@/types/pt-client';

export interface CreatePTClientInput {
  memberId: string;
  trainerName: string;
  packageName: string;
  sessionsTotal: number;
  sessionsLeft: number;
  startDate: string;
  endDate: string;
  nextSessionAt?: string;
  status?: PTClient['status'];
}

export interface UpdatePTClientInput {
  id: string;
  memberId?: string;
  trainerName?: string;
  packageName?: string;
  sessionsTotal?: number;
  sessionsLeft?: number;
  startDate?: string;
  endDate?: string;
  nextSessionAt?: string;
  status?: PTClient['status'];
}

type PTClientRow = TableRow<'pt_clients'>;
type PTClientInsert = TableInsert<'pt_clients'>;
type PTClientUpdate = TableUpdate<'pt_clients'>;
type PTClientMemberLookup = Pick<Member, 'id' | 'joinDate' | 'expiryDate'>;

interface PTClientServiceResult<TData> {
  data: TData;
  error: Error | null;
}

const normalizeOptionalValue = (value?: string | null) => {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : undefined;
};

const getTodayDate = () => new Date().toISOString().slice(0, 10);

const derivePTClientStatus = (
  sessionsLeft: number,
  endDate: string,
  fallbackStatus?: PTClient['status']
): PTClient['status'] => {
  if (fallbackStatus) {
    return fallbackStatus;
  }

  if (sessionsLeft <= 0) {
    return 'completed';
  }

  if (endDate && endDate < getTodayDate()) {
    return 'expired';
  }

  return 'active';
};

const normalizePTClientRow = (
  row: PTClientRow,
  members: PTClientMemberLookup[],
  fallback?: Partial<PTClient>
): PTClient => {
  const linkedMember = members.find((member) => member.id === row.member_id);
  const startDate = fallback?.startDate ?? linkedMember?.joinDate ?? getTodayDate();
  const endDate = fallback?.endDate ?? linkedMember?.expiryDate ?? startDate;

  return {
    id: row.id,
    memberId: row.member_id,
    trainerName: row.trainer?.trim() || fallback?.trainerName || 'Unassigned trainer',
    packageName: fallback?.packageName ?? `${row.sessions_total} Sessions`,
    sessionsTotal: row.sessions_total,
    sessionsLeft: row.sessions_left,
    startDate,
    endDate,
    nextSessionAt: normalizeOptionalValue(fallback?.nextSessionAt),
    status: derivePTClientStatus(row.sessions_left, endDate, fallback?.status),
  };
};

const buildCreatePTClientPayload = (
  input: CreatePTClientInput
): PTClientInsert => ({
  member_id: input.memberId,
  trainer: normalizeOptionalValue(input.trainerName) ?? null,
  sessions_total: input.sessionsTotal,
  sessions_left: input.sessionsLeft,
});

const buildUpdatePTClientPayload = (
  input: UpdatePTClientInput
): PTClientUpdate => {
  const payload: PTClientUpdate = {};

  if (input.memberId) {
    payload.member_id = input.memberId;
  }

  if (input.trainerName !== undefined) {
    payload.trainer = normalizeOptionalValue(input.trainerName) ?? null;
  }

  if (typeof input.sessionsTotal === 'number') {
    payload.sessions_total = input.sessionsTotal;
  }

  if (typeof input.sessionsLeft === 'number') {
    payload.sessions_left = input.sessionsLeft;
  }

  return payload;
};

export const ptClientsService = {
  create(input: CreatePTClientInput): PTClient {
    return {
      id: `pt_${crypto.randomUUID()}`,
      memberId: input.memberId,
      trainerName: input.trainerName.trim(),
      packageName: input.packageName.trim(),
      sessionsTotal: input.sessionsTotal,
      sessionsLeft: input.sessionsLeft,
      startDate: input.startDate,
      endDate: input.endDate,
      nextSessionAt: input.nextSessionAt || undefined,
      status: input.status ?? 'active',
    };
  },

  update(client: PTClient, input: UpdatePTClientInput): PTClient {
    return {
      ...client,
      memberId: input.memberId ?? client.memberId,
      trainerName: input.trainerName?.trim() ?? client.trainerName,
      packageName: input.packageName?.trim() ?? client.packageName,
      sessionsTotal: input.sessionsTotal ?? client.sessionsTotal,
      sessionsLeft: input.sessionsLeft ?? client.sessionsLeft,
      startDate: input.startDate ?? client.startDate,
      endDate: input.endDate ?? client.endDate,
      nextSessionAt: input.nextSessionAt ?? client.nextSessionAt,
      status: input.status ?? client.status,
    };
  },

  async getAllPTClients(
    members: PTClientMemberLookup[],
    fallbackClients: PTClient[] = []
  ): Promise<PTClientServiceResult<PTClient[]>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: [],
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('pt_clients')
      .select('*')
      .order('sessions_left', { ascending: true });

    if (error) {
      return {
        data: [],
        error: new Error(error.message),
      };
    }

    return {
      data: (((data ?? []) as unknown) as PTClientRow[]).map((row) => {
        const fallbackClient = fallbackClients.find(
          (item) => item.id === row.id || item.memberId === row.member_id
        );

        return normalizePTClientRow(row, members, fallbackClient);
      }),
      error: null,
    };
  },

  async createPTClient(
    input: CreatePTClientInput,
    members: PTClientMemberLookup[],
    fallbackClient?: PTClient
  ): Promise<PTClientServiceResult<PTClient | null>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: fallbackClient ?? null,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('pt_clients')
      .insert(buildCreatePTClientPayload(input) as never)
      .select('*')
      .single();

    if (error) {
      return {
        data: fallbackClient ?? null,
        error: new Error(error.message),
      };
    }

    return {
      data: data
        ? normalizePTClientRow(data, members, fallbackClient)
        : fallbackClient ?? null,
      error: null,
    };
  },

  async updatePTClient(
    ptClient: PTClient,
    input: UpdatePTClientInput,
    members: PTClientMemberLookup[]
  ): Promise<PTClientServiceResult<PTClient | null>> {
    const memberId = input.memberId ?? ptClient.memberId;

    if (!memberId) {
      return {
        data: ptClient,
        error: new Error('A valid member_id is required to sync PT clients.'),
      };
    }

    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: ptClient,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('pt_clients')
      .update(buildUpdatePTClientPayload({ ...input, memberId }) as never)
      .eq('id', ptClient.id)
      .select('*')
      .single();

    if (error) {
      return {
        data: ptClient,
        error: new Error(error.message),
      };
    }

    return {
      data: data ? normalizePTClientRow(data, members, ptClient) : ptClient,
      error: null,
    };
  },

  async deletePTClient(id: string): Promise<PTClientServiceResult<boolean>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: false,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { error } = await client.from('pt_clients').delete().eq('id', id);

    return {
      data: !error,
      error: error ? new Error(error.message) : null,
    };
  },
};
