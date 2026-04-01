'use client';

import { Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getFilteredConversations } from '@/features/inbox/utils/get-filtered-conversations';
import { cn } from '@/lib/cn';
import {
  formatCommunicationChannel,
  formatInboxConversationStatus,
  getCommunicationChannelBadgeVariant,
  getInboxConversationStatusBadgeVariant,
} from '@/lib/communication';
import { formatCompactDateTimeLabel } from '@/lib/date';
import { useInboxStore } from '@/store/use-inbox-store';
import type { InboxSource } from '@/types/inbox';

const widgetSources: InboxSource[] = ['instagram', 'whatsapp', 'facebook'];

const widgetDescriptions: Record<InboxSource, string> = {
  instagram: 'Instagram DMs only',
  whatsapp: 'WhatsApp chats only',
  facebook: 'Facebook chats only',
  website: 'Website chats only',
};

function InboxSourceWidget({ source }: { source: InboxSource }) {
  const conversations = useInboxStore((state) => state.conversations);
  const search = useInboxStore((state) => state.search);
  const selectedConversationId = useInboxStore((state) => state.selectedConversationId);
  const selectConversation = useInboxStore((state) => state.selectConversation);

  const filteredConversations = getFilteredConversations({
    conversations,
    search,
    sourceFilter: source,
  });
  const unreadCount = filteredConversations.reduce(
    (sum, conversation) => sum + conversation.unreadCount,
    0
  );

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-4 border-b border-[var(--border)] pb-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{formatCommunicationChannel(source)}</CardTitle>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {widgetDescriptions[source]}
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Badge variant={getCommunicationChannelBadgeVariant(source)}>
              {filteredConversations.length} threads
            </Badge>
            <Badge variant={unreadCount > 0 ? 'warning' : 'neutral'}>
              {unreadCount} unread
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-3 lg:max-h-[360px] lg:overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] p-5 text-center text-sm text-[var(--muted)]">
            No {formatCommunicationChannel(source)} conversations yet.
          </div>
        ) : (
          filteredConversations.map((conversation) => {
            const isSelected = conversation.id === selectedConversationId;

            return (
              <button
                key={conversation.id}
                type="button"
                onClick={() => selectConversation(conversation.id)}
                className={cn(
                  'w-full rounded-2xl border p-4 text-left transition',
                  isSelected
                    ? 'border-[rgba(212,175,55,0.35)] bg-[rgba(212,175,55,0.08)]'
                    : 'border-[var(--border)] bg-white/[0.02] hover:bg-white/[0.04]'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{conversation.contactName}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{conversation.phone}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[var(--muted)]">
                      {formatCompactDateTimeLabel(conversation.lastMessageAt)}
                    </p>
                    {conversation.unreadCount > 0 ? (
                      <div className="mt-2 flex justify-end">
                        <Badge variant="warning">{conversation.unreadCount} new</Badge>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge
                    variant={getInboxConversationStatusBadgeVariant(
                      conversation.context.status
                    )}
                  >
                    {formatInboxConversationStatus(conversation.context.status)}
                  </Badge>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-[var(--muted)]">
                  {conversation.preview}
                </p>
              </button>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

export function InboxChannelBoard() {
  const search = useInboxStore((state) => state.search);
  const setSearch = useInboxStore((state) => state.setSearch);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search across Instagram, WhatsApp, and Facebook inboxes"
          className="pl-9"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {widgetSources.map((source) => (
          <InboxSourceWidget key={source} source={source} />
        ))}
      </div>
    </div>
  );
}

export default InboxChannelBoard;
