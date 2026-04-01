import type { CallDirection, CallLog, CallSource, CallStatus } from '@/types/call-log';

export interface CreateCallLogInput {
  contactName: string;
  phone: string;
  direction: CallDirection;
  status: CallStatus;
  durationSeconds: number;
  assignedStaff: string;
  timestamp: string;
  source?: CallSource;
  notes?: string;
}

export interface UpdateCallLogStatusInput {
  id: string;
  status: CallStatus;
}

interface CallLogsServiceResult<TData> {
  data: TData;
  error: Error | null;
}

interface CallLogsResponse {
  callLogs?: CallLog[];
  callLog?: CallLog | null;
  error?: string | null;
}

const toError = (message: string) => new Error(message);

export const callLogsService = {
  create(input: CreateCallLogInput): CallLog {
    return {
      id: `call_${crypto.randomUUID()}`,
      contactName: input.contactName.trim(),
      phone: input.phone.trim(),
      direction: input.direction,
      status: input.status,
      durationSeconds: input.durationSeconds,
      assignedStaff: input.assignedStaff.trim(),
      timestamp: input.timestamp,
      source: input.source,
      notes: input.notes?.trim() || undefined,
    };
  },

  updateStatus(callLog: CallLog, input: UpdateCallLogStatusInput): CallLog {
    return {
      ...callLog,
      status: input.status,
    };
  },

  async getAllCallLogs(): Promise<CallLogsServiceResult<CallLog[]>> {
    try {
      const response = await fetch('/api/call-logs', { cache: 'no-store' });
      const payload = (await response.json()) as CallLogsResponse;

      if (!response.ok) {
        return {
          data: payload.callLogs ?? [],
          error: toError(payload.error ?? 'Call logs could not be loaded.'),
        };
      }

      return {
        data: payload.callLogs ?? [],
        error: null,
      };
    } catch (error) {
      return {
        data: [],
        error:
          error instanceof Error
            ? error
            : toError('Call logs could not be loaded.'),
      };
    }
  },

  async createRemote(
    input: CreateCallLogInput,
    fallbackCallLog?: CallLog
  ): Promise<CallLogsServiceResult<CallLog | null>> {
    try {
      const response = await fetch('/api/call-logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as CallLogsResponse;

      if (!response.ok) {
        return {
          data: fallbackCallLog ?? payload.callLog ?? null,
          error: toError(payload.error ?? 'Call log could not be created.'),
        };
      }

      return {
        data: payload.callLog ?? fallbackCallLog ?? null,
        error: null,
      };
    } catch (error) {
      return {
        data: fallbackCallLog ?? null,
        error:
          error instanceof Error
            ? error
            : toError('Call log could not be created.'),
      };
    }
  },

  async updateRemoteStatus(
    input: UpdateCallLogStatusInput,
    fallbackCallLog?: CallLog
  ): Promise<CallLogsServiceResult<CallLog | null>> {
    try {
      const response = await fetch('/api/call-logs', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as CallLogsResponse;

      if (!response.ok) {
        return {
          data: fallbackCallLog ?? payload.callLog ?? null,
          error: toError(payload.error ?? 'Call log could not be updated.'),
        };
      }

      return {
        data: payload.callLog ?? fallbackCallLog ?? null,
        error: null,
      };
    } catch (error) {
      return {
        data: fallbackCallLog ?? null,
        error:
          error instanceof Error
            ? error
            : toError('Call log could not be updated.'),
      };
    }
  },
};
