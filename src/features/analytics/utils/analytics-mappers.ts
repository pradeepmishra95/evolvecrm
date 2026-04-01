import { format, isSameMonth, parseISO, startOfMonth, subMonths } from 'date-fns';
import type { Member } from '@/types/member';
import type { Payment } from '@/types/payment';

export interface AnalyticsCollectionMeta {
  hasFetched?: boolean;
  dataSource?: 'mock' | 'firebase';
}

export interface TrailingMonthBucket {
  key: string;
  label: string;
  date: Date;
}

export function resolveAnalyticsCollection<T>(
  items: T[] | undefined,
  fallback: T[],
  meta?: AnalyticsCollectionMeta
) {
  if (!items || items.length === 0) {
    if (meta?.hasFetched && meta.dataSource === 'firebase') {
      return items ?? [];
    }

    return fallback;
  }

  return items;
}

export function buildTrailingMonthBuckets(
  count = 6,
  referenceDate = new Date()
): TrailingMonthBucket[] {
  return Array.from({ length: count }, (_, index) => {
    const date = startOfMonth(subMonths(referenceDate, count - index - 1));

    return {
      key: format(date, 'yyyy-MM'),
      label: format(date, 'MMM'),
      date,
    };
  });
}

export function groupCounts<T>(
  items: T[],
  getKey: (item: T) => string
): Record<string, number> {
  return items.reduce<Record<string, number>>((accumulator, item) => {
    const key = getKey(item);
    accumulator[key] = (accumulator[key] ?? 0) + 1;
    return accumulator;
  }, {});
}

export function sumBy<T>(items: T[], getValue: (item: T) => number) {
  return items.reduce((sum, item) => sum + getValue(item), 0);
}

export function filterPaidPayments(payments: Payment[]) {
  return payments.filter((payment) => payment.status === 'paid');
}

export function sumPaymentsForMonth(payments: Payment[], monthDate: Date) {
  return sumBy(
    payments.filter((payment) =>
      isSameMonth(parseAnalyticsDate(payment.paymentDate), monthDate)
    ),
    (payment) => payment.amount
  );
}

export function buildRevenueSeries(
  payments: Payment[],
  count = 6,
  referenceDate = new Date()
) {
  return buildTrailingMonthBuckets(count, referenceDate).map((bucket) => ({
    month: bucket.label,
    revenue: sumPaymentsForMonth(payments, bucket.date),
  }));
}

export function getLatestDate(values: string[]) {
  if (values.length === 0) {
    return '';
  }

  return [...values].sort().at(-1) ?? '';
}

export function resolveMemberForPayment(payment: Payment, members: Member[]) {
  const normalizedPhone = payment.phone.trim();
  const normalizedName = payment.memberName.trim().toLowerCase();

  return members.find((member) => {
    if (payment.memberId && member.id === payment.memberId) {
      return true;
    }

    if (normalizedPhone && member.phone === normalizedPhone) {
      return true;
    }

    return member.name.trim().toLowerCase() === normalizedName;
  });
}

export function parseAnalyticsDate(value: string) {
  return parseISO(value);
}
