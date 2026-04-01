'use client';

import { AddPaymentDialog } from '@/components/crm/payments/add-payment-dialog';

export function PaymentsPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Track collections, pending dues, and refund activity across the gym.
        </p>
      </div>

      <AddPaymentDialog />
    </div>
  );
}

export default PaymentsPageHeader;
