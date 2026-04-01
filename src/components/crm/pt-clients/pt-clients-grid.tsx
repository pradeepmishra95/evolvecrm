'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PTProgressBar from '@/components/crm/pt-clients/pt-progress-bar';
import { getFilteredPTClients } from '@/features/pt-clients/utils/get-filtered-pt-clients';
import {
  formatNextSession,
  formatPTClientStatus,
  getPTClientStatusBadgeVariant,
} from '@/lib/pt-client';
import { formatMemberProgram } from '@/lib/member';
import { useMemberStore } from '@/store/use-member-store';
import { usePTClientStore } from '@/store/use-pt-client-store';

export function PTClientsGrid() {
  const clients = usePTClientStore((state) => state.clients);
  const search = usePTClientStore((state) => state.search);
  const statusFilter = usePTClientStore((state) => state.statusFilter);
  const consumeSession = usePTClientStore((state) => state.useSession);
  const setSelectedClientId = usePTClientStore((state) => state.setSelectedClientId);
  const members = useMemberStore((state) => state.members);

  const filteredClients = getFilteredPTClients({
    clients,
    members,
    search,
    statusFilter,
  });

  if (filteredClients.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-[var(--muted)]">
          No PT clients match the current filters.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {filteredClients.map((client) => {
        const member = members.find((item) => item.id === client.memberId);
        const sessionsUsed = client.sessionsTotal - client.sessionsLeft;

        return (
          <Card key={client.id}>
            <CardHeader className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{member?.name ?? 'Unknown Member'}</CardTitle>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {member?.phone ?? 'Phone unavailable'}
                  </p>
                </div>
                <Badge variant={getPTClientStatusBadgeVariant(client.status)}>
                  {formatPTClientStatus(client.status)}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                {member ? <Badge variant="neutral">{formatMemberProgram(member.program)}</Badge> : null}
                <Badge variant="info">{client.packageName}</Badge>
                <Badge variant="neutral">{client.trainerName}</Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                  <p className="text-sm text-[var(--muted)]">Sessions Used</p>
                  <p className="mt-2 text-xl font-semibold">{sessionsUsed}</p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                  <p className="text-sm text-[var(--muted)]">Sessions Left</p>
                  <p className="mt-2 text-xl font-semibold">{client.sessionsLeft}</p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                  <p className="text-sm text-[var(--muted)]">Next Session</p>
                  <p className="mt-2 text-sm font-medium">{formatNextSession(client.nextSessionAt)}</p>
                </div>
              </div>

              <PTProgressBar client={client} />

              <div className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">Trainer</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{client.trainerName}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Package Window</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {client.startDate} to {client.endDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSelectedClientId(client.id)}>
                  View
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void consumeSession(client.id)}
                  disabled={client.sessionsLeft <= 0}
                >
                  Use Session
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default PTClientsGrid;
