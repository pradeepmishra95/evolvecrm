'use client';

import { Search } from 'lucide-react';
import FilterBar from '@/components/crm/shared/filter-bar';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatPaymentMethod, formatPaymentStatus } from '@/lib/payment';
import { usePaymentStore } from '@/store/use-payment-store';
import { paymentMethods, paymentStatuses } from '@/types/payment';
import type { PaymentMethod, PaymentStatus } from '@/types/payment';

export function PaymentsFilters() {
  const {
    search,
    statusFilter,
    methodFilter,
    setSearch,
    setStatusFilter,
    setMethodFilter,
  } = usePaymentStore();

  return (
    <FilterBar className="xl:grid-cols-[minmax(0,1fr)_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by member, phone, or reference..."
          className="pl-9"
        />
      </div>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as 'all' | PaymentStatus)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Status
        </option>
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

      <Select
        value={methodFilter}
        onChange={(event) =>
          setMethodFilter(event.target.value as 'all' | PaymentMethod)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All Methods
        </option>
        {paymentMethods.map((method) => (
          <option
            key={method}
            value={method}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatPaymentMethod(method)}
          </option>
        ))}
      </Select>
    </FilterBar>
  );
}

export default PaymentsFilters;
