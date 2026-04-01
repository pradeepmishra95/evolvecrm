export const memberPrograms = ['mma', 'calisthenics', 'pt'] as const;
export const memberPlans = ['monthly', 'quarterly', 'half-yearly'] as const;
export const memberStatuses = ['active', 'expired', 'frozen'] as const;

export type MemberProgram = (typeof memberPrograms)[number];
export type MemberPlan = (typeof memberPlans)[number];
export type MemberStatus = (typeof memberStatuses)[number];

export interface Member {
  id: string;
  name: string;
  phone: string;
  age?: number;
  gender?: string;
  trainingType?: string;
  experience?: string;
  program: MemberProgram;
  plan: MemberPlan;
  price: number;
  joinDate: string;
  expiryDate: string;
  status: MemberStatus;
}
