import type { Member } from '@/types/member';
import type { PTClient } from '@/types/pt-client';

interface Params {
  clients: PTClient[];
  members: Member[];
  search: string;
  statusFilter: 'all' | PTClient['status'];
}

export function getFilteredPTClients({
  clients,
  members,
  search,
  statusFilter,
}: Params) {
  return clients.filter((client) => {
    const member = members.find((item) => item.id === client.memberId);
    const query = search.trim().toLowerCase();

    const matchesSearch =
      query.length === 0 ||
      client.trainerName.toLowerCase().includes(query) ||
      client.packageName.toLowerCase().includes(query) ||
      member?.name.toLowerCase().includes(query) ||
      member?.phone.toLowerCase().includes(query);

    const matchesStatus = statusFilter === 'all' || client.status === statusFilter;

    return Boolean(matchesSearch) && matchesStatus;
  });
}
