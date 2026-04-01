'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import PTProgressBar from '@/components/crm/pt-clients/pt-progress-bar';
import { getFilteredPTClients } from '@/features/pt-clients/utils/get-filtered-pt-clients';
import {
  formatNextSession,
  formatPTClientStatus,
  getPTClientStatusBadgeVariant,
} from '@/lib/pt-client';
import { useMemberStore } from '@/store/use-member-store';
import { usePTClientStore } from '@/store/use-pt-client-store';
import { formatMemberProgram } from '@/lib/member';

export function PTClientsTable() {
  const clients = usePTClientStore((state) => state.clients);
  const search = usePTClientStore((state) => state.search);
  const statusFilter = usePTClientStore((state) => state.statusFilter);
  const setSelectedClientId = usePTClientStore((state) => state.setSelectedClientId);
  const consumeSession = usePTClientStore((state) => state.useSession);
  const members = useMemberStore((state) => state.members);

  const filteredClients = getFilteredPTClients({
    clients,
    members,
    search,
    statusFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[1080px]">
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Trainer</TableHead>
            <TableHead>Package</TableHead>
            <TableHead>Sessions</TableHead>
            <TableHead>Next Session</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredClients.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="py-12 text-center text-[var(--muted)]">
                No PT clients found.
              </TableCell>
            </TableRow>
          ) : (
            filteredClients.map((client) => {
              const member = members.find((item) => item.id === client.memberId);

              return (
                <TableRow key={client.id}>
                  <TableCell>
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedClientId(client.id)}
                        className="font-medium transition hover:text-[var(--primary)]"
                      >
                        {member?.name ?? 'Unknown Member'}
                      </button>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {member?.phone ?? '—'}
                      </p>
                      {member ? (
                        <Badge variant="neutral" className="mt-2">
                          {formatMemberProgram(member.program)}
                        </Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>{client.trainerName}</TableCell>
                  <TableCell>{client.packageName}</TableCell>
                  <TableCell>
                    <div>
                      <p>
                        {client.sessionsTotal - client.sessionsLeft}/{client.sessionsTotal} used
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {client.sessionsLeft} left
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{formatNextSession(client.nextSessionAt)}</TableCell>
                  <TableCell className="min-w-[180px]">
                    <PTProgressBar client={client} />
                  </TableCell>
                  <TableCell>
                    <Badge variant={getPTClientStatusBadgeVariant(client.status)}>
                      {formatPTClientStatus(client.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedClientId(client.id)}
                      >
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
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </DataTableCard>
  );
}
