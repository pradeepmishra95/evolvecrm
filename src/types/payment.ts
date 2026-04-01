export const paymentMethods = ['cash', 'upi'] as const;
export const paymentStatuses = [
  'paid',
  'pending',
  'overdue',
  'refunded',
] as const;

export type PaymentMethod = (typeof paymentMethods)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];

export interface Payment {
  id: string;
  memberId?: string;
  memberName: string;
  phone: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
  reference?: string;
  notes?: string;
}
