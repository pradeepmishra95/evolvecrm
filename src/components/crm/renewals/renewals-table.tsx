'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFilteredRenewals } from '@/features/renewals/utils/get-filtered-renewals';
import { formatDateLabel, getDaysFromToday } from '@/lib/date';
import {
  formatRenewalStatus,
  formatDaysRemaining,
  getRenewalStatusBadgeVariant,
} from '@/lib/renewal';
import { formatCurrency } from '@/lib/utils';
import { formatMemberPlan, formatMemberProgram } from '@/lib/member';
import { useRenewalStore } from '@/store/use-renewal-store';
import { cn } from '@/lib/cn';

export function RenewalsTable() {
  const { renewals, search, statusFilter, planFilter, markRenewed } = useRenewalStore();

  const filteredRenewals = getFilteredRenewals({
    renewals,
    search,
    statusFilter,
    planFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[1100px]">
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Current Plan</TableHead>
            <TableHead>Expiry Date</TableHead>
            <TableHead>Days Remaining</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredRenewals.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="py-12 text-center text-[var(--muted)]">
                No renewals match the current filters.
              </TableCell>
            </TableRow>
          ) : (
            filteredRenewals.map((renewal) => {
              const daysRemaining = getDaysFromToday(renewal.expiryDate);
              const isOverdue = renewal.renewalStatus === 'overdue';

              return (
                <TableRow
                  key={renewal.id}
                  className={cn(
                    isOverdue && 'bg-[rgba(239,68,68,0.08)] hover:bg-[rgba(239,68,68,0.12)]'
                  )}
                >
                  <TableCell className="font-medium">{renewal.memberName}</TableCell>
                  <TableCell>{renewal.phone}</TableCell>
                  <TableCell>{formatMemberProgram(renewal.program)}</TableCell>
                  <TableCell>{formatMemberPlan(renewal.currentPlan)}</TableCell>
                  <TableCell>{formatDateLabel(renewal.expiryDate)}</TableCell>
                  <TableCell>
                    {renewal.renewalStatus === 'renewed'
                      ? 'Renewed'
                      : formatDaysRemaining(daysRemaining)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRenewalStatusBadgeVariant(renewal.renewalStatus)}>
                      {formatRenewalStatus(renewal.renewalStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatCurrency(renewal.amount)}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant={renewal.renewalStatus === 'renewed' ? 'ghost' : 'secondary'}
                      disabled={renewal.renewalStatus === 'renewed'}
                      onClick={() => void markRenewed(renewal.id)}
                    >
                      {renewal.renewalStatus === 'renewed' ? 'Renewed' : 'Mark Renewed'}
                    </Button>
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

export default RenewalsTable;
