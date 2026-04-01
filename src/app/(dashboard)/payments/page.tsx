"use client";

import { useEffect } from 'react';
import { PaymentsFilters } from '@/components/crm/payments/payments-filters';
import { PaymentsPageHeader } from '@/components/crm/payments/payments-page-header';
import { PaymentsStats } from '@/components/crm/payments/payments-stats';
import { PaymentsTable } from '@/components/crm/payments/payments-table';
import { usePaymentStore } from '@/store/use-payment-store';

export default function PaymentsPage() {
  const fetchPayments = usePaymentStore((state) => state.fetchPayments);
  const hasFetched = usePaymentStore((state) => state.hasFetched);

  useEffect(() => {
    if (hasFetched) {
      return;
    }

    void fetchPayments();
  }, [fetchPayments, hasFetched]);

  return (
    <section className="space-y-6">
      <PaymentsPageHeader />
      <PaymentsStats />
      <PaymentsFilters />
      <PaymentsTable />
    </section>
  );
}
