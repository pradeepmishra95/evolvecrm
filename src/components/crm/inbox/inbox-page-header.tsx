'use client';

import { InboxRealtimeControls } from '@/components/crm/inbox/inbox-realtime-controls';
import { Badge } from '@/components/ui/badge';
import { useInboxStore } from '@/store/use-inbox-store';
import type { InboxSource } from '@/types/inbox';

const visibleInboxSources = new Set<InboxSource>([
  'instagram',
  'whatsapp',
  'facebook',
]);

export function InboxPageHeader() {
  const conversations = useInboxStore((state) => state.conversations);
  const visibleConversations = conversations.filter((conversation) =>
    visibleInboxSources.has(conversation.context.source)
  );

  const unreadCount = visibleConversations.reduce(
    (sum, conversation) => sum + conversation.unreadCount,
    0
  );

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Inbox</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Keep Instagram, WhatsApp, and Facebook chats in dedicated inbox widgets with one shared reply panel.
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 lg:items-end">
        <div className="flex flex-wrap gap-2">
          <Badge variant="neutral">{visibleConversations.length} channel threads</Badge>
          <Badge variant={unreadCount > 0 ? 'warning' : 'success'}>
            {unreadCount} unread
          </Badge>
        </div>
        <InboxRealtimeControls />
      </div>
    </div>
  );
}

export default InboxPageHeader;
