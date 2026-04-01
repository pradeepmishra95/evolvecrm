'use client';

import { Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import {
  formatCommunicationChannel,
  formatInboxConversationStatus,
  getCommunicationChannelBadgeVariant,
  getInboxConversationStatusBadgeVariant,
} from '@/lib/communication';
import { formatTimeLabel } from '@/lib/date';
import { useInboxStore } from '@/store/use-inbox-store';

const formatDeliveryStatus = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function InboxThread() {
  const conversations = useInboxStore((state) => state.conversations);
  const selectedConversationId = useInboxStore((state) => state.selectedConversationId);
  const draft = useInboxStore((state) => state.draft);
  const dataSource = useInboxStore((state) => state.dataSource);
  const isSending = useInboxStore((state) => state.isSending);
  const setDraft = useInboxStore((state) => state.setDraft);
  const sendMessage = useInboxStore((state) => state.sendMessage);

  const conversation =
    conversations.find((item) => item.id === selectedConversationId) ?? null;

  if (!conversation) {
    return (
      <Card className="h-full">
        <CardContent className="flex h-full min-h-[420px] items-center justify-center text-sm text-[var(--muted)] lg:min-h-[520px]">
          Select a conversation to view the thread.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full overflow-hidden">
      <CardHeader className="space-y-4 border-b border-[var(--border)] pb-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <CardTitle>{conversation.contactName}</CardTitle>
            <p className="mt-1 text-sm text-[var(--muted)]">{conversation.phone}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant={getCommunicationChannelBadgeVariant(conversation.context.source)}>
              {formatCommunicationChannel(conversation.context.source)}
            </Badge>
            <Badge
              variant={getInboxConversationStatusBadgeVariant(conversation.context.status)}
            >
              {formatInboxConversationStatus(conversation.context.status)}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex min-h-[420px] flex-col gap-4 p-4 lg:min-h-[520px]">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {conversation.messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex',
                message.direction === 'outbound' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'max-w-[90%] rounded-2xl border px-4 py-3 sm:max-w-[82%]',
                  message.direction === 'outbound'
                    ? 'border-[rgba(212,175,55,0.3)] bg-[rgba(212,175,55,0.12)]'
                    : 'border-[var(--border)] bg-white/[0.04]'
                )}
              >
                <p className="text-sm leading-6">{message.text}</p>
                <p className="mt-2 text-right text-xs text-[var(--muted)]">
                  {message.author} • {formatTimeLabel(message.timestamp)}
                  {message.direction === 'outbound' && message.deliveryStatus
                    ? ` • ${formatDeliveryStatus(message.deliveryStatus)}`
                    : ''}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4">
          <Textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a reply, follow-up, or resolution note"
            className="min-h-[120px]"
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--muted)]">
              {dataSource === 'firebase'
                ? 'Messages sync to connected channels when Meta credentials are configured.'
                : 'Messages stay local until the Firebase inbox backend and Meta channels are configured.'}
            </p>
            <Button
              onClick={() => void sendMessage()}
              disabled={!draft.trim() || isSending}
              rightIcon={<Send className="h-4 w-4" />}
            >
              {isSending ? 'Sending...' : 'Send Message'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default InboxThread;
