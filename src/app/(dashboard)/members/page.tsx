"use client";

import { useEffect } from 'react';
import { MemberDetailDrawer } from '@/components/crm/members/member-detail-drawer';
import { MembersFilters } from '@/components/crm/members/members-filters';
import { MembersPageHeader } from '@/components/crm/members/members-page-header';
import { MembersStats } from '@/components/crm/members/members-stats';
import { MembersTable } from '@/components/crm/members/members-table';
import { useMemberStore } from '@/store/use-member-store';

export default function MembersPage() {
  const fetchMembers = useMemberStore((state) => state.fetchMembers);
  const hasFetched = useMemberStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchMembers();
  }, [fetchMembers, hasFetched]);

  return (
    <section className="space-y-6">
      <MembersPageHeader />
      <MembersStats />
      <MembersFilters />
      <MembersTable />
      <MemberDetailDrawer />
    </section>
  );
}
