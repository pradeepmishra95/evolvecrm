'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFilteredAutoReplyRules } from '@/features/auto-reply/utils/get-filtered-auto-reply-rules';
import {
  formatCommunicationChannel,
  getCommunicationChannelBadgeVariant,
} from '@/lib/communication';
import { formatRelativeTimeLabel } from '@/lib/date';
import { useAutoReplyStore } from '@/store/use-auto-reply-store';

export function AutoReplyRules() {
  const rules = useAutoReplyStore((state) => state.rules);
  const search = useAutoReplyStore((state) => state.search);
  const channelFilter = useAutoReplyStore((state) => state.channelFilter);
  const toggleRule = useAutoReplyStore((state) => state.toggleRule);

  const filteredRules = getFilteredAutoReplyRules({
    rules,
    search,
    channelFilter,
  });

  if (filteredRules.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-[var(--muted)]">
          No auto reply rules match the current filters.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {filteredRules.map((rule) => (
        <Card key={rule.id}>
          <CardHeader className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle>{rule.title}</CardTitle>
                <p className="mt-2 text-sm text-[var(--muted)]">{rule.description}</p>
              </div>
              <Badge variant={rule.enabled ? 'success' : 'warning'}>
                {rule.enabled ? 'Enabled' : 'Paused'}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant={getCommunicationChannelBadgeVariant(rule.channel)}>
                {formatCommunicationChannel(rule.channel)}
              </Badge>
              <Badge variant="neutral">{rule.trigger}</Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-[var(--border)] bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                Template Preview
              </p>
              <p className="mt-3 text-sm leading-6 text-[var(--text)]">{rule.sampleMessage}</p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Owned by {rule.owner}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Updated {formatRelativeTimeLabel(rule.updatedAt)}
                </p>
              </div>

              <Button
                variant={rule.enabled ? 'ghost' : 'secondary'}
                onClick={() => toggleRule(rule.id)}
              >
                {rule.enabled ? 'Pause Rule' : 'Enable Rule'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default AutoReplyRules;
