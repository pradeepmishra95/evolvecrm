import { create } from 'zustand';
import { toast } from 'sonner';
import { mockInboxConversations } from '@/data/mock/inbox';
import { inboxService } from '@/features/inbox/services/inbox-service';
import type { InboxConversation, InboxSource } from '@/types/inbox';

type InboxDataSource = 'mock' | 'firebase';

const visibleInboxSources = new Set<InboxSource>([
  'instagram',
  'whatsapp',
  'facebook',
]);

interface InboxStoreState {
  conversations: InboxConversation[];
  search: string;
  sourceFilter: 'all' | InboxSource;
  selectedConversationId: string | null;
  draft: string;
  isFetching: boolean;
  isSending: boolean;
  hasFetched: boolean;
  dataSource: InboxDataSource;
  autoRefreshEnabled: boolean;
  soundAlertsEnabled: boolean;
  lastSyncedAt: string | null;
  setSearch: (value: string) => void;
  setSourceFilter: (value: 'all' | InboxSource) => void;
  selectConversation: (id: string) => void;
  setDraft: (value: string) => void;
  setAutoRefreshEnabled: (value: boolean) => void;
  setSoundAlertsEnabled: (value: boolean) => void;
  fetchConversations: () => Promise<void>;
  sendMessage: () => Promise<void>;
}

export const useInboxStore = create<InboxStoreState>((set, get) => ({
  conversations: mockInboxConversations,
  search: '',
  sourceFilter: 'all',
  selectedConversationId: mockInboxConversations[0]?.id ?? null,
  draft: '',
  isFetching: false,
  isSending: false,
  hasFetched: false,
  dataSource: 'mock',
  autoRefreshEnabled: true,
  soundAlertsEnabled: true,
  lastSyncedAt: null,

  setSearch: (value) => set({ search: value }),
  setSourceFilter: (value) => set({ sourceFilter: value }),
  setAutoRefreshEnabled: (value) => set({ autoRefreshEnabled: value }),
  setSoundAlertsEnabled: (value) => set({ soundAlertsEnabled: value }),
  selectConversation: (id) => {
    const state = get();

    set((currentState) => ({
      selectedConversationId: id,
      conversations: currentState.conversations.map((conversation) =>
        conversation.id === id ? { ...conversation, unreadCount: 0 } : conversation
      ),
    }));

    if (state.dataSource === 'firebase') {
      void inboxService.markConversationRead(id).then((result) => {
        if (result.error) {
          console.error('[inbox] mark read sync failed', result.error);
        }
      });
    }
  },
  setDraft: (value) => set({ draft: value }),
  fetchConversations: async () => {
    let shouldFetch = false;

    set((state) => {
      if (state.isFetching) {
        return state;
      }

      shouldFetch = true;
      return { isFetching: true };
    });

    if (!shouldFetch) {
      return;
    }

    const result = await inboxService.fetchConversations();

    if (result.error) {
      console.error('[inbox] fetch sync failed', result.error);
      set((state) => ({
        conversations: state.conversations.length > 0 ? state.conversations : mockInboxConversations,
        selectedConversationId:
          state.selectedConversationId ??
          state.conversations[0]?.id ??
          mockInboxConversations[0]?.id ??
          null,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set((state) => ({
      selectedConversationId: (() => {
        const selectedConversation = result.data.find(
          (conversation) => conversation.id === state.selectedConversationId
        );

        if (
          selectedConversation &&
          visibleInboxSources.has(selectedConversation.context.source)
        ) {
          return state.selectedConversationId;
        }

        return (
          result.data.find((conversation) =>
            visibleInboxSources.has(conversation.context.source)
          )?.id ?? null
        );
      })(),
      conversations: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
      lastSyncedAt: new Date().toISOString(),
    }));
  },
  sendMessage: async () => {
    const state = get();
    const text = state.draft.trim();

    if (!state.selectedConversationId || !text) {
      return;
    }

    const existingConversation = state.conversations.find(
      (conversation) => conversation.id === state.selectedConversationId
    );

    if (!existingConversation) {
      return;
    }

    const optimisticConversation = inboxService.sendMessage(existingConversation, {
      text,
      deliveryStatus: 'queued',
    });

    set((currentState) => ({
      draft: '',
      isSending: true,
      hasFetched: true,
      conversations: currentState.conversations.map((conversation) =>
        conversation.id === currentState.selectedConversationId
          ? optimisticConversation
          : conversation
      ),
    }));

    toast.success('Message queued');

    if (state.dataSource !== 'firebase') {
      set({ isSending: false, dataSource: 'mock' });
      return;
    }

    const result = await inboxService.sendConversationMessage({
      conversationId: existingConversation.id,
      text,
    });

    if (result.error) {
      console.error('[inbox] send sync failed', result.error);
      toast.error(result.error.message);
    }

    set((currentState) => ({
      conversations:
        result.data.conversation
          ? currentState.conversations.map((conversation) =>
              conversation.id === existingConversation.id
                ? result.data.conversation!
                : conversation
            )
          : currentState.conversations,
      isSending: false,
      dataSource:
        result.data.conversation || result.data.synced
          ? 'firebase'
          : currentState.dataSource,
    }));
  },
}));
