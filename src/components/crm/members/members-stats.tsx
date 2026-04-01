'use client';

import { Card } from '@/components/ui/card';
import { getMemberLifecycleTag } from '@/lib/member';
import { useMemberStore } from '@/store/use-member-store';
import { formatCurrency } from '@/lib/utils';

export function MembersStats() {
  const members = useMemberStore((state) => state.members);

  const total = members.length;
  const active = members.filter((member) => member.status === 'active').length;
  const dueSoon = members.filter((member) => {
    const lifecycle = getMemberLifecycleTag(member);
    return lifecycle?.label.includes('Due') ?? false;
  }).length;
  const frozen = members.filter((member) => member.status === 'frozen').length;
  const revenue = members.reduce((sum, member) => sum + member.price, 0);

  const items = [
    { label: 'Total Members', value: total.toLocaleString('en-IN') },
    { label: 'Active Members', value: active.toLocaleString('en-IN') },
    { label: 'Due Soon', value: dueSoon.toLocaleString('en-IN') },
    { label: 'Frozen Members', value: frozen.toLocaleString('en-IN') },
    { label: 'Membership Revenue', value: formatCurrency(revenue) },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <div className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </div>
        </Card>
      ))}
    </div>
  );
}

export default MembersStats;
