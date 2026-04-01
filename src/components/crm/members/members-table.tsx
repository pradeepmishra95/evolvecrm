'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getFilteredMembers } from '@/features/members/utils/get-filtered-members';
import { formatDateLabel } from '@/lib/date';
import {
  formatCurrency,
  formatOptionalValue,
  formatTitleLabel,
} from '@/lib/utils';
import {
  formatMemberId,
  formatMemberPlan,
  formatMemberProgram,
  formatMemberStatus,
  getMemberLifecycleTag,
  getMemberStatusBadgeVariant,
} from '@/lib/member';
import { useMemberStore } from '@/store/use-member-store';

export function MembersTable() {
  const {
    members,
    search,
    statusFilter,
    programFilter,
    setSelectedMemberId,
  } = useMemberStore();

  const filteredMembers = getFilteredMembers({
    members,
    search,
    statusFilter,
    programFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[1520px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">No.</TableHead>
            <TableHead>Member</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Training Type</TableHead>
            <TableHead>Experience</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Billing</TableHead>
            <TableHead>Expiry</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredMembers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={12} className="py-12 text-center text-[var(--muted)]">
                No members found.
              </TableCell>
            </TableRow>
          ) : (
            filteredMembers.map((member, index) => {
              const lifecycleTag = getMemberLifecycleTag(member);

              return (
                <TableRow
                  key={member.id}
                  className={member.status === 'frozen' ? 'bg-[rgba(245,158,11,0.06)]' : undefined}
                >
                  <TableCell className="text-sm text-[var(--muted)]">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedMemberId(member.id)}
                        className="font-medium transition hover:text-[var(--primary)]"
                      >
                        {member.name}
                      </button>
                      <p className="mt-1 text-xs text-[var(--muted)]">{formatMemberId(member.id)}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">{member.phone}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {formatOptionalValue(member.age)}
                  </TableCell>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {formatTitleLabel(member.gender)}
                  </TableCell>
                  <TableCell className="min-w-[140px] text-sm text-[var(--muted)]">
                    {formatTitleLabel(member.trainingType)}
                  </TableCell>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {formatTitleLabel(member.experience)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="neutral">{formatMemberProgram(member.program)}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="info">{formatMemberPlan(member.plan)}</Badge>
                      {lifecycleTag ? <Badge variant={lifecycleTag.variant}>{lifecycleTag.label}</Badge> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{formatCurrency(member.price)}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Joined {formatDateLabel(member.joinDate)}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p>{formatDateLabel(member.expiryDate)}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {member.status === 'expired' ? 'Needs renewal action' : 'Membership window'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getMemberStatusBadgeVariant(member.status)}>
                      {formatMemberStatus(member.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setSelectedMemberId(member.id)}
                      >
                        Renew
                      </Button>
                      <Button size="sm" variant="ghost" disabled>
                        Message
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

export default MembersTable;
