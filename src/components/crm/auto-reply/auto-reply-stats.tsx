'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useAutoReplyStore } from '@/store/use-auto-reply-store';

export function AutoReplyStats() {
  const rules = useAutoReplyStore((state) => state.rules);

  const enabledRules = rules.filter((rule) => rule.enabled).length;
  const pausedRules = rules.length - enabledRules;
  const channelsCovered = new Set(rules.map((rule) => rule.channel)).size;
  const customerFacing = rules.filter(
    (rule) =>
      rule.enabled &&
      (rule.channel === 'whatsapp' ||
        rule.channel === 'instagram' ||
        rule.channel === 'facebook')
  ).length;

  const items = [
    { label: 'Automation Rules', value: rules.length.toLocaleString('en-IN') },
    { label: 'Live Rules', value: enabledRules.toLocaleString('en-IN') },
    { label: 'Paused Rules', value: pausedRules.toLocaleString('en-IN') },
    { label: 'Customer Channels Covered', value: customerFacing || channelsCovered },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default AutoReplyStats;
