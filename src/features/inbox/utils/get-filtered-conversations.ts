import type { InboxConversation, InboxSource } from '@/types/inbox';

interface GetFilteredConversationsInput {
  conversations: InboxConversation[];
  search: string;
  sourceFilter: 'all' | InboxSource;
}

export function getFilteredConversations({
  conversations,
  search,
  sourceFilter,
}: GetFilteredConversationsInput) {
  const query = search.trim().toLowerCase();

  return conversations.filter((conversation) => {
    const matchesSource =
      sourceFilter === 'all' || conversation.context.source === sourceFilter;

    const matchesSearch =
      !query ||
      conversation.contactName.toLowerCase().includes(query) ||
      conversation.phone.includes(query) ||
      conversation.preview.toLowerCase().includes(query) ||
      conversation.context.notes.toLowerCase().includes(query) ||
      conversation.context.tags.some((tag) => tag.toLowerCase().includes(query));

    return matchesSource && matchesSearch;
  });
}

export default getFilteredConversations;
