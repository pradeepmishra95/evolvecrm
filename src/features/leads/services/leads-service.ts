import type { Lead, LeadSource, LeadStage } from '@/types/lead';
import type { LeadCaptureMode, LeadIntakeChannelId } from '@/types/lead-intake';

export interface CreateLeadInput {
  name: string;
  phone: string;
  source: LeadSource;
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
}

export interface UpdateLeadStageInput {
  id: string;
  stage: LeadStage;
}

export interface UpdateLeadInput {
  id: string;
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
}

type PersistedLeadInput = UpdateLeadInput | UpdateLeadStageInput;

interface LeadServiceResult<TData> {
  data: TData;
  error: Error | null;
}

interface FetchLeadsResponse {
  leads?: Lead[];
  lead?: Lead | null;
  error?: string | null;
}

const toError = (message: string) => new Error(message);

export const leadsService = {
  create(input: CreateLeadInput): Lead {
    const now = new Date().toISOString();

    return {
      id: `lead_${crypto.randomUUID()}`,
      name: input.name.trim(),
      phone: input.phone.trim(),
      source: input.source,
      stage: input.stage ?? 'new',
      programInterestedIn: input.programInterestedIn?.trim() || undefined,
      followUp1: input.followUp1?.trim() || undefined,
      followUp2: input.followUp2?.trim() || undefined,
      followUp3: input.followUp3?.trim() || undefined,
      assignedTo: input.assignedTo?.trim() || undefined,
      followUpDate: input.followUpDate || undefined,
      notes: input.notes?.trim() || undefined,
      captureMode: input.captureMode,
      intakeChannel: input.intakeChannel,
      externalFormId: input.externalFormId,
      createdAt: now,
      updatedAt: now,
    };
  },

  updateStage(lead: Lead, input: UpdateLeadStageInput): Lead {
    return {
      ...lead,
      stage: input.stage,
      updatedAt: new Date().toISOString(),
    };
  },

  update(lead: Lead, input: UpdateLeadInput): Lead {
    return {
      ...lead,
      stage: input.stage ?? lead.stage,
      programInterestedIn:
        input.programInterestedIn !== undefined
          ? input.programInterestedIn.trim() || undefined
          : lead.programInterestedIn,
      followUp1:
        input.followUp1 !== undefined
          ? input.followUp1.trim() || undefined
          : lead.followUp1,
      followUp2:
        input.followUp2 !== undefined
          ? input.followUp2.trim() || undefined
          : lead.followUp2,
      followUp3:
        input.followUp3 !== undefined
          ? input.followUp3.trim() || undefined
          : lead.followUp3,
      assignedTo:
        input.assignedTo !== undefined
          ? input.assignedTo.trim() || undefined
          : lead.assignedTo,
      followUpDate:
        input.followUpDate !== undefined
          ? input.followUpDate || undefined
          : lead.followUpDate,
      notes:
        input.notes !== undefined
          ? input.notes.trim() || undefined
          : lead.notes,
      captureMode: input.captureMode ?? lead.captureMode,
      intakeChannel: input.intakeChannel ?? lead.intakeChannel,
      externalFormId: input.externalFormId ?? lead.externalFormId,
      updatedAt: new Date().toISOString(),
    };
  },

  async getAllLeads(): Promise<LeadServiceResult<Lead[]>> {
    try {
      const response = await fetch('/api/leads', { cache: 'no-store' });
      const payload = (await response.json()) as FetchLeadsResponse;

      if (!response.ok) {
        return {
          data: payload.leads ?? [],
          error: toError(payload.error ?? 'Leads could not be loaded.'),
        };
      }

      return {
        data: payload.leads ?? [],
        error: null,
      };
    } catch (error) {
      return {
        data: [],
        error:
          error instanceof Error ? error : toError('Leads could not be loaded.'),
      };
    }
  },

  async createLead(
    input: CreateLeadInput,
    fallbackLead?: Lead
  ): Promise<LeadServiceResult<Lead | null>> {
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as FetchLeadsResponse;

      if (!response.ok) {
        return {
          data: fallbackLead ?? payload.lead ?? null,
          error: toError(payload.error ?? 'Lead could not be created.'),
        };
      }

      return {
        data: payload.lead ?? fallbackLead ?? null,
        error: null,
      };
    } catch (error) {
      return {
        data: fallbackLead ?? null,
        error:
          error instanceof Error ? error : toError('Lead could not be created.'),
      };
    }
  },

  async updateLead(
    lead: Lead,
    input: PersistedLeadInput
  ): Promise<LeadServiceResult<Lead | null>> {
    try {
      const response = await fetch('/api/leads', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as FetchLeadsResponse;

      if (!response.ok) {
        return {
          data: lead,
          error: toError(payload.error ?? 'Lead could not be updated.'),
        };
      }

      return {
        data: payload.lead ?? lead,
        error: null,
      };
    } catch (error) {
      return {
        data: lead,
        error:
          error instanceof Error ? error : toError('Lead could not be updated.'),
      };
    }
  },

  async deleteLead(): Promise<LeadServiceResult<boolean>> {
    return {
      data: false,
      error: toError('Lead deletion is not enabled in the simplified CRM flow.'),
    };
  },
};
