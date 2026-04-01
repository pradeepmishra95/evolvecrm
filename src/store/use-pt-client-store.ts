import { create } from 'zustand';
import { toast } from 'sonner';
import { mockPTClients } from '@/data/mock/pt-clients';
import {
  ptClientsService,
  type CreatePTClientInput,
  type UpdatePTClientInput,
} from '@/features/pt-clients/services/pt-clients-service';
import { isFirebaseDataSyncEnabled } from '@/lib/firebase/config';
import { useMemberStore } from '@/store/use-member-store';
import type { PTClient } from '@/types/pt-client';

type PTClientsDataSource = 'mock' | 'firebase';

interface UpdatePTClientOptions {
  successMessage?: string;
}

const logPTClientSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[pt-clients] ${action} sync failed`, error);
};

const resolvePTClientMember = async (memberId?: string) => {
  const memberStore = useMemberStore.getState();

  if (isFirebaseDataSyncEnabled() && !memberStore.hasFetched) {
    await memberStore.fetchMembers();
  }

  if (!memberId) {
    return undefined;
  }

  return useMemberStore.getState().members.find((member) => member.id === memberId);
};

interface PTClientStoreState {
  clients: PTClient[];
  search: string;
  statusFilter: 'all' | PTClient['status'];
  view: 'table' | 'cards';
  selectedClientId: string | null;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: PTClientsDataSource;
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | PTClient['status']) => void;
  setView: (value: 'table' | 'cards') => void;
  setSelectedClientId: (id: string | null) => void;
  fetchPTClients: () => Promise<void>;
  createClient: (input: CreatePTClientInput) => void;
  createPTClientAsync: (input: CreatePTClientInput) => Promise<void>;
  updateClient: (input: UpdatePTClientInput) => void;
  updatePTClientAsync: (
    input: UpdatePTClientInput,
    options?: UpdatePTClientOptions
  ) => Promise<void>;
  useSession: (id: string) => Promise<void>;
}

export const usePTClientStore = create<PTClientStoreState>((set, get) => ({
  clients: mockPTClients,
  search: '',
  statusFilter: 'all',
  view: 'table',
  selectedClientId: null,
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  setView: (value) => set({ view: value }),
  setSelectedClientId: (id) => set({ selectedClientId: id }),

  fetchPTClients: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    if (!isFirebaseDataSyncEnabled()) {
      set({
        clients: state.clients.length > 0 ? state.clients : mockPTClients,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      });
      return;
    }

    set({ isFetching: true });

    const memberStore = useMemberStore.getState();
    if (!memberStore.hasFetched) {
      await memberStore.fetchMembers();
    }

    const result = await ptClientsService.getAllPTClients(
      useMemberStore.getState().members,
      state.clients
    );

    if (result.error) {
      logPTClientSyncError('fetch', result.error);
      set((currentState) => ({
        clients: currentState.clients.length > 0 ? currentState.clients : mockPTClients,
        selectedClientId:
          currentState.clients.some((client) => client.id === currentState.selectedClientId)
            ? currentState.selectedClientId
            : null,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set((currentState) => ({
      clients: result.data,
      selectedClientId: result.data.some(
        (client) => client.id === currentState.selectedClientId
      )
        ? currentState.selectedClientId
        : null,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    }));
  },

  createClient: (input) =>
    set((state) => {
      const newClient = ptClientsService.create(input);
      toast.success('PT client created');

      return {
        clients: [newClient, ...state.clients],
      };
    }),

  createPTClientAsync: async (input) => {
    const member = await resolvePTClientMember(input.memberId);
    const optimisticClient = ptClientsService.create({
      ...input,
      memberId: member?.id ?? input.memberId,
    });

    set((state) => ({
      clients: [optimisticClient, ...state.clients],
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('PT client created');

    if (!isFirebaseDataSyncEnabled()) {
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const result = await ptClientsService.createPTClient(
      {
        ...input,
        memberId: member?.id ?? input.memberId,
      },
      useMemberStore.getState().members,
      optimisticClient
    );

    if (result.error || !result.data) {
      logPTClientSyncError('create', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      clients: state.clients.map((client) =>
        client.id === optimisticClient.id ? result.data! : client
      ),
      selectedClientId:
        state.selectedClientId === optimisticClient.id
          ? result.data!.id
          : state.selectedClientId,
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updateClient: (input) =>
    set((state) => {
      const existing = state.clients.find((item) => item.id === input.id);
      if (!existing) return state;

      toast.success('PT client updated');

      return {
        clients: state.clients.map((item) =>
          item.id === input.id ? ptClientsService.update(item, input) : item
        ),
      };
    }),

  updatePTClientAsync: async (input, options) => {
    const existingClient = get().clients.find((client) => client.id === input.id);

    if (!existingClient) {
      return;
    }

    const member = await resolvePTClientMember(input.memberId ?? existingClient.memberId);
    const optimisticClient = ptClientsService.update(existingClient, {
      ...input,
      memberId: member?.id ?? input.memberId ?? existingClient.memberId,
    });

    set((state) => ({
      clients: state.clients.map((client) =>
        client.id === input.id ? optimisticClient : client
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success(options?.successMessage ?? 'PT client updated');

    if (!isFirebaseDataSyncEnabled()) {
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const result = await ptClientsService.updatePTClient(
      optimisticClient,
      {
        ...input,
        memberId: member?.id ?? input.memberId ?? existingClient.memberId,
      },
      useMemberStore.getState().members
    );

    if (result.error || !result.data) {
      logPTClientSyncError('update', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      clients: state.clients.map((client) =>
        client.id === input.id ? result.data! : client
      ),
      selectedClientId:
        state.selectedClientId === input.id ? result.data!.id : state.selectedClientId,
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  useSession: async (id) => {
    const existing = get().clients.find((item) => item.id === id);
    if (!existing) {
      return;
    }

    if (existing.sessionsLeft <= 0) {
      toast.info('No sessions left');
      return;
    }

    const nextSessionsLeft = existing.sessionsLeft - 1;
    const nextStatus = nextSessionsLeft === 0 ? 'completed' : existing.status;

    await get().updatePTClientAsync(
      {
        id,
        memberId: existing.memberId,
        sessionsLeft: nextSessionsLeft,
        status: nextStatus,
      },
      {
        successMessage: 'Session marked as used',
      }
    );
  },
}));
