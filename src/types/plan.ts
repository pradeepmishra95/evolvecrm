import type { MemberPlan, MemberProgram } from '@/types/member';

export interface Plan {
  id: string;
  name: string;
  program: MemberProgram;
  duration: MemberPlan;
  price: number;
  active: boolean;
  features: string[];
  tags: string[];
  description?: string;
}
