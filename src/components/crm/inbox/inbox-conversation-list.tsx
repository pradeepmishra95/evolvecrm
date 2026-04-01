'use client';

import { Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { getFilteredConversations } from '@/features/inbox/utils/get-filtered-conversations';
import { cn } from '@/lib/cn';
import {
  formatCommunicationChannel,
  getCommunicationChannelBadgeVariant,
  formatInboxConversationStatus,
  getInboxConversationStatusBadgeVariant,
} from '@/lib/communication';
import { formatCompactDateTimeLabel } from '@/lib/date';
import { useInboxStore } from '@/store/use-inbox-store';
import { inboxSources } from '@/types/inbox';

export function InboxConversationList() {
  const conversations = useInboxStore((state) => state.conversations);
  const search = useInboxStore((state) => state.search);
  const sourceFilter = useInboxStore((state) => state.sourceFilter);
  const selectedConversationId = useInboxStore((state) => state.selectedConversationId);
  const setSearch = useInboxStore((state) => state.setSearch);
  const setSourceFilter = useInboxStore((state) => state.setSourceFilter);
  const selectConversation = useInboxStore((state) => state.selectConversation);

  const filteredConversations = getFilteredConversations({
    conversations,
    search,
    sourceFilter,
  });

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="space-y-4 border-b border-[var(--border)] pb-5">
        <div>
          <CardTitle>Conversations</CardTitle>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Filter active threads by source and intent.
          </p>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by contact, note, or tag"
              className="pl-9"
            />
          </div>

          <Select
            value={sourceFilter}
            onChange={(event) =>
              setSourceFilter(event.target.value as typeof sourceFilter)
            }
          >
            <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
              All sources
            </option>
            {inboxSources.map((source) => (
              <option
                key={source}
                value={source}
                className="bg-[var(--panel)] text-[var(--text)]"
              >
                {formatCommunicationChannel(source)}
              </option>
            ))}
          </Select>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 overflow-y-auto p-3 lg:max-h-[calc(100vh-19rem)]">
        {filteredConversations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--muted)]">
            No conversations match the current filters.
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
                    variant={getCommunicationChannelBadgeVariant(
                      conversation.context.source
                    )}
                  >
                    {formatCommunicationChannel(conversation.context.source)}
                  </Badge>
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

export default InboxConversationList;
