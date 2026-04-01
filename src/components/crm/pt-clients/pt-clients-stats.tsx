'use client';

import { Card, CardContent } from '@/components/ui/card';
import { usePTClientStore } from '@/store/use-pt-client-store';

export function PTClientsStats() {
  const clients = usePTClientStore((state) => state.clients);
  const today = new Date().toISOString().slice(0, 10);

  const total = clients.length;
  const active = clients.filter((item) => item.status === 'active').length;
  const completed = clients.filter((item) => item.status === 'completed').length;
  const sessionsLeft = clients.reduce((sum, item) => sum + item.sessionsLeft, 0);
  const upcomingToday = clients.filter((item) =>
    item.nextSessionAt?.slice(0, 10) === today
  ).length;

  const items = [
    { label: 'Total PT Clients', value: total },
    { label: 'Active Packages', value: active },
    { label: 'Completed Packages', value: completed },
    { label: 'Sessions Left', value: sessionsLeft },
    { label: 'Sessions Today', value: upcomingToday },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">
              {item.value.toLocaleString('en-IN')}
            </h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
