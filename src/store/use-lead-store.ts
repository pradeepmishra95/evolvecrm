import { create } from 'zustand';
import { toast } from 'sonner';
import { mockLeads } from '@/data/mock/leads';
import {
  leadsService,
  type CreateLeadInput,
  type UpdateLeadInput,
  type UpdateLeadStageInput,
} from '@/features/leads/services/leads-service';
import type { Lead, LeadSource, LeadStage } from '@/types/lead';

type LeadsView = 'table' | 'kanban';
type LeadsDataSource = 'mock' | 'firebase';
type LeadMutationInput = UpdateLeadInput | UpdateLeadStageInput;

const isStageOnlyLeadUpdate = (
  input: LeadMutationInput
): input is UpdateLeadStageInput =>
  'stage' in input &&
  Object.keys(input).every((key) => key === 'id' || key === 'stage');

const logLeadSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[leads] ${action} sync failed`, error);
};

interface LeadStoreState {
  leads: Lead[];
  search: string;
  stageFilter: 'all' | LeadStage;
  sourceFilter: 'all' | LeadSource;
  selectedLeadId: string | null;
  view: LeadsView;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: LeadsDataSource;
  setSearch: (value: string) => void;
  setStageFilter: (value: 'all' | LeadStage) => void;
  setSourceFilter: (value: 'all' | LeadSource) => void;
  setSelectedLeadId: (id: string | null) => void;
  setView: (view: LeadsView) => void;
  fetchLeads: () => Promise<void>;
  createLead: (input: CreateLeadInput) => void;
  createLeadAsync: (input: CreateLeadInput) => Promise<void>;
  updateLeadStage: (input: UpdateLeadStageInput) => void;
  updateLead: (input: UpdateLeadInput) => void;
  updateLeadAsync: (input: LeadMutationInput) => Promise<void>;
  markLeadConverted: (id: string) => void;
}

export const useLeadStore = create<LeadStoreState>((set, get) => ({
  leads: mockLeads,
  search: '',
  stageFilter: 'all',
  sourceFilter: 'all',
  selectedLeadId: null,
  view: 'table',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setStageFilter: (value) => set({ stageFilter: value }),
  setSourceFilter: (value) => set({ sourceFilter: value }),
  setSelectedLeadId: (id) => set({ selectedLeadId: id }),
  setView: (view) => set({ view }),

  fetchLeads: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    set({ isFetching: true });

    const result = await leadsService.getAllLeads();

    if (result.error) {
      logLeadSyncError('fetch', result.error);
      set((currentState) => ({
        leads: currentState.leads.length > 0 ? currentState.leads : mockLeads,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set((currentState) => ({
      leads: result.data,
      selectedLeadId: result.data.some(
        (lead) => lead.id === currentState.selectedLeadId
      )
        ? currentState.selectedLeadId
        : null,
      isFetching: false,
      hasFetched: true,
      dataSource: result.data.length > 0 ? 'firebase' : currentState.dataSource,
    }));
  },

  createLead: (input) =>
    set((state) => {
      const newLead = leadsService.create(input);
      toast.success('Lead created successfully');

      return {
        leads: [newLead, ...state.leads],
      };
    }),

  createLeadAsync: async (input) => {
    const optimisticLead = leadsService.create(input);

    set((state) => ({
      leads: [optimisticLead, ...state.leads],
      isSyncing: true,
      hasFetched: true,
      dataSource: state.dataSource,
    }));
    toast.success('Lead created successfully');

    const result = await leadsService.createLead(input, optimisticLead);

    if (result.error || !result.data) {
      logLeadSyncError('create', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === optimisticLead.id ? result.data! : lead
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updateLeadStage: (input) =>
    set((state) => {
      const lead = state.leads.find((item) => item.id === input.id);
      if (!lead) return state;

      toast.success(`Lead moved to ${input.stage}`);

      return {
        leads: state.leads.map((item) =>
          item.id === input.id ? leadsService.updateStage(item, input) : item
        ),
      };
    }),

  updateLead: (input) =>
    set((state) => {
      const lead = state.leads.find((item) => item.id === input.id);
      if (!lead) return state;

      toast.success('Lead updated');

      return {
        leads: state.leads.map((item) =>
          item.id === input.id ? leadsService.update(item, input) : item
        ),
      };
    }),

  updateLeadAsync: async (input) => {
    const existingLead = get().leads.find((lead) => lead.id === input.id);

    if (!existingLead) {
      return;
    }

    const optimisticLead = isStageOnlyLeadUpdate(input)
      ? leadsService.updateStage(existingLead, input)
      : leadsService.update(existingLead, input);

    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === input.id ? optimisticLead : lead
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: state.dataSource,
    }));

    toast.success(
      isStageOnlyLeadUpdate(input)
        ? `Lead moved to ${input.stage}`
        : 'Lead updated'
    );

    const result = await leadsService.updateLead(optimisticLead, input);

    if (result.error || !result.data) {
      logLeadSyncError('update', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === input.id ? result.data! : lead
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  markLeadConverted: (id) =>
    set((state) => ({
      leads: state.leads.map((item) =>
        item.id === id
          ? leadsService.updateStage(item, {
              id,
              stage: 'converted',
            })
          : item
      ),
    })),
}));
