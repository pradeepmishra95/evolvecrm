'use client';

import { Badge } from '@/components/ui/badge';
import { AddAutoReplyDialog } from '@/components/crm/auto-reply/add-auto-reply-dialog';
import { useAutoReplyStore } from '@/store/use-auto-reply-store';

export function AutoReplyPageHeader() {
  const rules = useAutoReplyStore((state) => state.rules);

  const enabledRules = rules.filter((rule) => rule.enabled).length;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex flex-wrap gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Auto Reply</h1>
          <Badge variant="neutral">UI-first automation</Badge>
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Configure response templates and routing alerts for high-volume lead channels.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant={enabledRules > 0 ? 'success' : 'warning'}>
          {enabledRules} live rules
        </Badge>
        <AddAutoReplyDialog />
      </div>
    </div>
  );
}

export default AutoReplyPageHeader;
