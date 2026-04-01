import { create } from 'zustand';
import { toast } from 'sonner';
import {
  trialsService,
  type CreateTrialInput,
  type UpdateTrialInput,
  type UpdateTrialStatusInput,
} from '@/features/trials/services/trials-service';
import { getNextTrialStatus } from '@/lib/trial';
import { useLeadStore } from '@/store/use-lead-store';
import { useStaffStore } from '@/store/use-staff-store';
import type { MemberProgram } from '@/types/member';
import type { Lead } from '@/types/lead';
import type { StaffMember } from '@/types/staff';
import type { TrialBooking, TrialStatus } from '@/types/trial';

type TrialsDataSource = 'empty' | 'firebase';

const logTrialSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[trials] ${action} sync failed`, error);
};

const findLinkedLead = (
  input: Partial<Pick<TrialBooking, 'leadId' | 'name' | 'phone'>>,
  leads: Lead[]
) => {
  const normalizedPhone = input.phone?.trim();
  const normalizedName = input.name?.trim().toLowerCase();

  return leads.find((lead) => {
    if (input.leadId && lead.id === input.leadId) {
      return true;
    }

    if (normalizedPhone && lead.phone === normalizedPhone) {
      return true;
    }

    return Boolean(
      normalizedName && lead.name.trim().toLowerCase() === normalizedName
    );
  });
};

const resolveTrialLead = async (
  input: Partial<Pick<CreateTrialInput | UpdateTrialInput, 'leadId' | 'name' | 'phone'>>
) => {
  const leadStore = useLeadStore.getState();

  if (!leadStore.hasFetched) {
    await leadStore.fetchLeads();
  }

  return findLinkedLead(input, useLeadStore.getState().leads);
};

const getCoachLookups = (): Array<Pick<StaffMember, 'id' | 'name'>> =>
  useStaffStore.getState().staff.map((coach) => ({
    id: coach.id,
    name: coach.name,
  }));

interface TrialStoreState {
  trials: TrialBooking[];
  search: string;
  statusFilter: 'all' | TrialStatus;
  programFilter: 'all' | MemberProgram;
  selectedDate: string;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: TrialsDataSource;
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | TrialStatus) => void;
  setProgramFilter: (value: 'all' | MemberProgram) => void;
  setSelectedDate: (value: string) => void;
  fetchTrials: () => Promise<void>;
  createTrial: (input: CreateTrialInput) => void;
  createTrialAsync: (input: CreateTrialInput) => Promise<void>;
  updateTrialStatus: (input: UpdateTrialStatusInput) => void;
  updateTrialAsync: (input: UpdateTrialInput) => Promise<void>;
  advanceTrialStatus: (id: string) => Promise<void>;
}

export const useTrialStore = create<TrialStoreState>((set, get) => ({
  trials: [],
  search: '',
  statusFilter: 'all',
  programFilter: 'all',
  selectedDate: '',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'empty',

  setSearch: (value) => set({ search: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  setProgramFilter: (value) => set({ programFilter: value }),
  setSelectedDate: (value) => set({ selectedDate: value }),

  fetchTrials: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    set({ isFetching: true });

    const leadStore = useLeadStore.getState();
    if (!leadStore.hasFetched) {
      await leadStore.fetchLeads();
    }

    const result = await trialsService.getAllTrials(
      useLeadStore.getState().leads,
      getCoachLookups(),
      state.trials
    );

    if (result.error) {
      logTrialSyncError('fetch', result.error);
      set((currentState) => ({
        trials: currentState.trials,
        isFetching: false,
        hasFetched: true,
        dataSource: currentState.dataSource,
      }));
      return;
    }

    set({
      trials: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    });
  },

  createTrial: (input) =>
    set((state) => {
      const linkedLead = findLinkedLead(input, useLeadStore.getState().leads);
      const newTrial = trialsService.create({
        ...input,
        leadId: linkedLead?.id ?? input.leadId,
      });
      toast.success('Trial booking added');

      return {
        trials: [newTrial, ...state.trials],
      };
    }),

  createTrialAsync: async (input) => {
    const linkedLead = await resolveTrialLead(input);
    const optimisticTrial = trialsService.create({
      ...input,
      leadId: linkedLead?.id ?? input.leadId,
    });

    set((state) => ({
      trials: [optimisticTrial, ...state.trials],
      isSyncing: true,
      hasFetched: true,
      dataSource: state.dataSource,
    }));
    toast.success('Trial booking added');

    const result = await trialsService.createTrial(
      {
        ...input,
        leadId: linkedLead?.id ?? input.leadId,
      },
      useLeadStore.getState().leads,
      getCoachLookups(),
      optimisticTrial
    );

    if (result.error || !result.data) {
      logTrialSyncError('create', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      trials: state.trials.map((trial) =>
        trial.id === optimisticTrial.id ? result.data! : trial
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updateTrialStatus: (input) =>
    set((state) => {
      const existing = state.trials.find((trial) => trial.id === input.id);
      if (!existing) return state;

      toast.success(`Trial marked ${input.status}`);

      return {
        trials: state.trials.map((trial) =>
          trial.id === input.id
            ? trialsService.updateStatus(trial, input)
            : trial
        ),
      };
    }),

  updateTrialAsync: async (input) => {
    const existingTrial = get().trials.find((trial) => trial.id === input.id);

    if (!existingTrial) {
      return;
    }

    const linkedLead = await resolveTrialLead({
      leadId: input.leadId ?? existingTrial.leadId,
      name: input.name ?? existingTrial.name,
      phone: input.phone ?? existingTrial.phone,
    });
    const optimisticTrial = trialsService.update(existingTrial, {
      ...input,
      leadId: linkedLead?.id ?? input.leadId ?? existingTrial.leadId,
    });

    set((state) => ({
      trials: state.trials.map((trial) =>
        trial.id === input.id ? optimisticTrial : trial
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: state.dataSource,
    }));

    toast.success(
      input.status ? `Trial marked ${input.status}` : 'Trial updated'
    );

    const result = await trialsService.updateTrial(
      optimisticTrial,
      {
        ...input,
        leadId: linkedLead?.id ?? input.leadId ?? existingTrial.leadId,
      },
      useLeadStore.getState().leads,
      getCoachLookups()
    );

    if (result.error || !result.data) {
      logTrialSyncError('update', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      trials: state.trials.map((trial) =>
        trial.id === input.id ? result.data! : trial
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  advanceTrialStatus: async (id) => {
    const existing = get().trials.find((trial) => trial.id === id);
    if (!existing) {
      return;
    }

    const nextStatus = getNextTrialStatus(existing.status);
    if (!nextStatus) {
      return;
    }

    await get().updateTrialAsync({
      id,
      status: nextStatus,
    });
  },
}));
