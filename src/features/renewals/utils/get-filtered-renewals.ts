import type { MemberPlan } from '@/types/member';
import type { RenewalRecord, RenewalStatus } from '@/types/renewal';

interface GetFilteredRenewalsInput {
  renewals: RenewalRecord[];
  search: string;
  statusFilter: 'all' | RenewalStatus;
  planFilter: 'all' | MemberPlan;
}

export function getFilteredRenewals({
  renewals,
  search,
  statusFilter,
  planFilter,
}: GetFilteredRenewalsInput) {
  const query = search.trim().toLowerCase();

  return renewals.filter((renewal) => {
    const matchesSearch =
      query.length === 0 ||
      renewal.memberName.toLowerCase().includes(query) ||
      renewal.phone.includes(query) ||
      renewal.program.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === 'all' || renewal.renewalStatus === statusFilter;
    const matchesPlan =
      planFilter === 'all' || renewal.currentPlan === planFilter;

    return matchesSearch && matchesStatus && matchesPlan;
  });
}
