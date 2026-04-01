import type { Member, MemberProgram, MemberStatus } from '@/types/member';

interface Params {
  members: Member[];
  search: string;
  statusFilter: 'all' | MemberStatus;
  programFilter: 'all' | MemberProgram;
}

export function getFilteredMembers({
  members,
  search,
  statusFilter,
  programFilter,
}: Params) {
  return members.filter((member) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      query.length === 0 ||
      member.name.toLowerCase().includes(query) ||
      member.phone.toLowerCase().includes(query) ||
      member.program.toLowerCase().includes(query) ||
      member.plan.toLowerCase().includes(query) ||
      member.id.toLowerCase().includes(query);

    const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
    const matchesProgram = programFilter === 'all' || member.program === programFilter;

    return matchesSearch && matchesStatus && matchesProgram;
  });
}
