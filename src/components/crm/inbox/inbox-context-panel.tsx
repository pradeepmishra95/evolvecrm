'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  formatCommunicationChannel,
  formatInboxContactType,
  formatInboxConversationStatus,
  getCommunicationChannelBadgeVariant,
  getInboxContactTypeBadgeVariant,
  getInboxConversationStatusBadgeVariant,
} from '@/lib/communication';
import { formatMemberProgram } from '@/lib/member';
import { useInboxStore } from '@/store/use-inbox-store';

export function InboxContextPanel() {
  const conversations = useInboxStore((state) => state.conversations);
  const selectedConversationId = useInboxStore((state) => state.selectedConversationId);

  const conversation =
    conversations.find((item) => item.id === selectedConversationId) ?? null;

  if (!conversation) {
    return null;
  }

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="space-y-4 border-b border-[var(--border)] pb-5">
        <div>
          <CardTitle>Contact Context</CardTitle>
          <p className="mt-1 text-sm text-[var(--muted)]">
            CRM context, ownership, and talking points for the active thread.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant={getInboxContactTypeBadgeVariant(conversation.context.contactType)}>
            {formatInboxContactType(conversation.context.contactType)}
          </Badge>
          <Badge variant={getCommunicationChannelBadgeVariant(conversation.context.source)}>
            {formatCommunicationChannel(conversation.context.source)}
          </Badge>
          <Badge
            variant={getInboxConversationStatusBadgeVariant(conversation.context.status)}
          >
            {formatInboxConversationStatus(conversation.context.status)}
          </Badge>
          {conversation.context.program ? (
            <Badge variant="neutral">
              {formatMemberProgram(conversation.context.program)}
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5">
        <div className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4">
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Contact</p>
          <p className="mt-2 font-medium">{conversation.contactName}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{conversation.phone}</p>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Owner: <span className="text-[var(--text)]">{conversation.context.owner}</span>
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          {conversation.context.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4"
            >
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                {stat.label}
              </p>
              <p className="mt-2 text-sm font-medium">{stat.value}</p>
            </div>
          ))}
        </div>

        <div>
          <p className="text-sm font-medium">Tags</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {conversation.context.tags.map((tag) => (
              <Badge key={tag} variant="neutral">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4">
          <p className="text-sm font-medium">Notes</p>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            {conversation.context.notes}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default InboxContextPanel;
