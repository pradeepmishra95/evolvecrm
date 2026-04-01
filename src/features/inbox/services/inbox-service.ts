import type { InboxConversation, InboxMessage } from '@/types/inbox';

export interface SendInboxMessageInput {
  text: string;
  author?: string;
  sentAt?: string;
  deliveryStatus?: InboxMessage['deliveryStatus'];
}

interface InboxServiceResult<TData> {
  data: TData;
  error: Error | null;
}

interface FetchInboxConversationsResponse {
  conversations?: InboxConversation[];
  error?: string;
}

interface SendInboxMessageResponse {
  conversation?: InboxConversation | null;
  error?: string | null;
  synced?: boolean;
}

const toError = (message: string) => new Error(message);

export const inboxService = {
  createMessage(input: SendInboxMessageInput): InboxMessage {
    return {
      id: `msg_${crypto.randomUUID()}`,
      author: input.author?.trim() || 'GymCRM Team',
      direction: 'outbound',
      text: input.text.trim(),
      timestamp: input.sentAt ?? new Date().toISOString(),
      deliveryStatus: input.deliveryStatus ?? 'queued',
    };
  },

  sendMessage(
    conversation: InboxConversation,
    input: SendInboxMessageInput
  ): InboxConversation {
    const message = this.createMessage(input);

    return {
      ...conversation,
      preview: message.text,
      lastMessageAt: message.timestamp,
      unreadCount: 0,
      messages: [...conversation.messages, message],
    };
  },

  async fetchConversations(): Promise<InboxServiceResult<InboxConversation[]>> {
    try {
      const response = await fetch('/api/inbox/conversations', {
        cache: 'no-store',
      });
      const payload = (await response.json()) as FetchInboxConversationsResponse;

      if (!response.ok) {
        return {
          data: payload.conversations ?? [],
          error: toError(payload.error ?? 'Inbox conversations could not be loaded.'),
        };
      }

      return {
        data: payload.conversations ?? [],
        error: null,
      };
    } catch (error) {
      return {
        data: [],
        error:
          error instanceof Error
            ? error
            : toError('Inbox conversations could not be loaded.'),
      };
    }
  },

  async markConversationRead(conversationId: string): Promise<InboxServiceResult<boolean>> {
    try {
      const response = await fetch('/api/inbox/conversations/read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversationId }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };

        return {
          data: false,
          error: toError(payload.error ?? 'Conversation could not be marked as read.'),
        };
      }

      return {
        data: true,
        error: null,
      };
    } catch (error) {
      return {
        data: false,
        error:
          error instanceof Error
            ? error
            : toError('Conversation could not be marked as read.'),
      };
    }
  },

  async sendConversationMessage(input: {
    conversationId: string;
    text: string;
  }): Promise<InboxServiceResult<{ conversation: InboxConversation | null; synced: boolean }>> {
    try {
      const response = await fetch('/api/inbox/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });
      const payload = (await response.json()) as SendInboxMessageResponse;

      if (!response.ok) {
        return {
          data: {
            conversation: payload.conversation ?? null,
            synced: payload.synced ?? false,
          },
          error: toError(payload.error ?? 'Message could not be sent.'),
        };
      }

      return {
        data: {
          conversation: payload.conversation ?? null,
          synced: payload.synced ?? true,
        },
        error: null,
      };
    } catch (error) {
      return {
        data: {
          conversation: null,
          synced: false,
        },
        error:
          error instanceof Error ? error : toError('Message could not be sent.'),
      };
    }
  },
};
