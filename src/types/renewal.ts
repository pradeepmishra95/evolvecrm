import type { MemberPlan, MemberProgram } from '@/types/member';

export const renewalStatuses = ['upcoming', 'due', 'overdue', 'renewed'] as const;

export type RenewalStatus = (typeof renewalStatuses)[number];

export interface RenewalRecord {
  id: string;
  memberId?: string;
  memberName: string;
  phone: string;
  program: MemberProgram;
  currentPlan: MemberPlan;
  expiryDate: string;
  amount: number;
  renewalStatus: RenewalStatus;
}
