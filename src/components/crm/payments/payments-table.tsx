'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFilteredPayments } from '@/features/payments/utils/get-filtered-payments';
import { formatDateLabel } from '@/lib/date';
import {
  formatPaymentMethod,
  formatPaymentStatus,
  getPaymentMethodBadgeVariant,
  getPaymentStatusBadgeVariant,
} from '@/lib/payment';
import { formatCurrency } from '@/lib/utils';
import { usePaymentStore } from '@/store/use-payment-store';
import { paymentStatuses } from '@/types/payment';
import type { PaymentStatus } from '@/types/payment';

export function PaymentsTable() {
  const { payments, search, statusFilter, methodFilter, updatePaymentAsync } =
    usePaymentStore();

  const filteredPayments = getFilteredPayments({
    payments,
    search,
    statusFilter,
    methodFilter,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[960px]">
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Update Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Reference</TableHead>
            <TableHead>Notes</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredPayments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="py-12 text-center text-[var(--muted)]">
                No payments found.
              </TableCell>
            </TableRow>
          ) : (
            filteredPayments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="font-medium">{payment.memberName}</TableCell>
                <TableCell>{payment.phone}</TableCell>
                <TableCell>{formatCurrency(payment.amount)}</TableCell>
                <TableCell>
                  <Badge variant={getPaymentMethodBadgeVariant(payment.method)}>
                    {formatPaymentMethod(payment.method)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getPaymentStatusBadgeVariant(payment.status)}>
                    {formatPaymentStatus(payment.status)}
                  </Badge>
                </TableCell>
                <TableCell className="min-w-[180px]">
                  <Select
                    value={payment.status}
                    onChange={(event) =>
                      void updatePaymentAsync({
                        id: payment.id,
                        status: event.target.value as PaymentStatus,
                      })
                    }
                  >
                    {paymentStatuses.map((status) => (
                      <option
                        key={status}
                        value={status}
                        className="bg-[var(--panel)] text-[var(--text)]"
                      >
                        {formatPaymentStatus(status)}
                      </option>
                    ))}
                  </Select>
                </TableCell>
                <TableCell>{formatDateLabel(payment.paymentDate)}</TableCell>
                <TableCell>{payment.reference ?? '—'}</TableCell>
                <TableCell className="max-w-[240px] text-[var(--muted)]">
                  {payment.notes ?? '—'}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </DataTableCard>
  );
}

export default PaymentsTable;
