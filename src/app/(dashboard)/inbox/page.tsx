'use client';

import { useEffect } from 'react';
import { InboxChannelBoard } from '@/components/crm/inbox/inbox-channel-board';
import { InboxContextPanel } from '@/components/crm/inbox/inbox-context-panel';
import { InboxPageHeader } from '@/components/crm/inbox/inbox-page-header';
import { InboxThread } from '@/components/crm/inbox/inbox-thread';
import { useInboxStore } from '@/store/use-inbox-store';

export default function InboxPage() {
  const hasFetched = useInboxStore((state) => state.hasFetched);
  const fetchConversations = useInboxStore((state) => state.fetchConversations);

  useEffect(() => {
    if (!hasFetched) {
      void fetchConversations();
    }
  }, [fetchConversations, hasFetched]);

  return (
    <section className="space-y-6">
      <InboxPageHeader />
      <InboxChannelBoard />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] [&>*]:min-w-0">
        <InboxThread />
        <div>
          <InboxContextPanel />
        </div>
      </div>
    </section>
  );
}
