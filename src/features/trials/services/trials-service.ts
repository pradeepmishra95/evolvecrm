import { getNextTrialStatus } from '@/lib/trial';
import type { Lead } from '@/types/lead';
import type { MemberProgram } from '@/types/member';
import type { StaffMember } from '@/types/staff';
import type { TrialBooking, TrialSource, TrialStatus } from '@/types/trial';

export interface CreateTrialInput {
  leadId?: string;
  name: string;
  phone: string;
  program: MemberProgram;
  trialDate: string;
  timeSlot: string;
  assignedCoach: string;
  source: TrialSource;
  status?: TrialStatus;
  notes?: string;
}

export interface UpdateTrialStatusInput {
  id: string;
  status: TrialStatus;
}

export interface UpdateTrialInput {
  id: string;
  leadId?: string;
  name?: string;
  phone?: string;
  program?: MemberProgram;
  trialDate?: string;
  timeSlot?: string;
  assignedCoach?: string;
  source?: TrialSource;
  status?: TrialStatus;
  notes?: string;
}

type TrialLeadLookup = Pick<Lead, 'id' | 'name' | 'phone' | 'source'>;
type TrialCoachLookup = Pick<StaffMember, 'id' | 'name'>;

interface TrialServiceResult<TData> {
  data: TData;
  error: Error | null;
}

interface FetchTrialsResponse {
  trials?: TrialBooking[];
  trial?: TrialBooking | null;
  error?: string | null;
}

const toError = (message: string) => new Error(message);

const normalizeOptionalValue = (value?: string | null) => value?.trim() || undefined;

export const trialsService = {
  create(input: CreateTrialInput): TrialBooking {
    return {
      id: `trial_${crypto.randomUUID()}`,
      leadId: normalizeOptionalValue(input.leadId),
      name: input.name.trim(),
      phone: input.phone.trim(),
      program: input.program,
      trialDate: input.trialDate,
      timeSlot: input.timeSlot.trim(),
      assignedCoach: input.assignedCoach.trim(),
      status: input.status ?? 'booked',
      source: input.source,
      notes: input.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
  },

  update(trial: TrialBooking, input: UpdateTrialInput): TrialBooking {
    return {
      ...trial,
      leadId: input.leadId ?? trial.leadId,
      name: input.name?.trim() || trial.name,
      phone: input.phone?.trim() || trial.phone,
      program: input.program ?? trial.program,
      trialDate: input.trialDate ?? trial.trialDate,
      timeSlot: input.timeSlot?.trim() || trial.timeSlot,
      assignedCoach: input.assignedCoach?.trim() || trial.assignedCoach,
      source: input.source ?? trial.source,
      status: input.status ?? trial.status,
      notes:
        input.notes !== undefined
          ? normalizeOptionalValue(input.notes)
          : trial.notes,
    };
  },

  updateStatus(
    trial: TrialBooking,
    input: UpdateTrialStatusInput
  ): TrialBooking {
    return trialsService.update(trial, input);
  },

  advanceStatus(trial: TrialBooking): TrialBooking {
    const nextStatus = getNextTrialStatus(trial.status);

    if (!nextStatus) {
      return trial;
    }

    return trialsService.update(trial, { id: trial.id, status: nextStatus });
  },

  async getAllTrials(
    leads: TrialLeadLookup[],
    coaches: TrialCoachLookup[],
    fallbackTrials: TrialBooking[] = []
  ): Promise<TrialServiceResult<TrialBooking[]>> {
    void leads;
    void coaches;
    void fallbackTrials;

    try {
      const response = await fetch('/api/trials', { cache: 'no-store' });
      const payload = (await response.json()) as FetchTrialsResponse;

      if (!response.ok) {
        return {
          data: payload.trials ?? [],
          error: toError(payload.error ?? 'Trials could not be loaded.'),
        };
      }

      return {
        data: payload.trials ?? [],
        error: null,
      };
    } catch (error) {
      return {
        data: [],
        error:
          error instanceof Error ? error : toError('Trials could not be loaded.'),
      };
    }
  },

  async createTrial(
    input: CreateTrialInput,
    _leads: TrialLeadLookup[],
    _coaches: TrialCoachLookup[],
    fallbackTrial?: TrialBooking
  ): Promise<TrialServiceResult<TrialBooking | null>> {
    try {
      const response = await fetch('/api/trials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as FetchTrialsResponse;

      if (!response.ok) {
        return {
          data: fallbackTrial ?? payload.trial ?? null,
          error: toError(payload.error ?? 'Trial could not be created.'),
        };
      }

      return {
        data: payload.trial ?? fallbackTrial ?? null,
        error: null,
      };
    } catch (error) {
      return {
        data: fallbackTrial ?? null,
        error:
          error instanceof Error ? error : toError('Trial could not be created.'),
      };
    }
  },

  async updateTrial(
    trial: TrialBooking,
    input: UpdateTrialInput,
    leads: TrialLeadLookup[],
    coaches: TrialCoachLookup[]
  ): Promise<TrialServiceResult<TrialBooking | null>> {
    void leads;
    void coaches;

    try {
      const response = await fetch('/api/trials', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as FetchTrialsResponse;

      if (!response.ok) {
        return {
          data: trial,
          error: toError(payload.error ?? 'Trial could not be updated.'),
        };
      }

      return {
        data: payload.trial ?? trial,
        error: null,
      };
    } catch (error) {
      return {
        data: trial,
        error:
          error instanceof Error ? error : toError('Trial could not be updated.'),
      };
    }
  },

  async deleteTrial(): Promise<TrialServiceResult<boolean>> {
    return {
      data: false,
      error: toError('Trial deletion is not enabled in the simplified CRM flow.'),
    };
  },
};
