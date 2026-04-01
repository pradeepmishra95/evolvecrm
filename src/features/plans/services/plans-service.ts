import type { MemberPlan, MemberProgram } from '@/types/member';
import type { Plan } from '@/types/plan';

export interface CreatePlanInput {
  name: string;
  program: MemberProgram;
  duration: MemberPlan;
  price: number;
  features: string[];
  tags: string[];
  description?: string;
  active?: boolean;
}

export const plansService = {
  create(input: CreatePlanInput): Plan {
    return {
      id: `plan_${crypto.randomUUID()}`,
      name: input.name.trim(),
      program: input.program,
      duration: input.duration,
      price: input.price,
      features: input.features.filter(Boolean),
      tags: input.tags.filter(Boolean),
      description: input.description?.trim() || undefined,
      active: input.active ?? true,
    };
  },

  toggleStatus(plan: Plan): Plan {
    return {
      ...plan,
      active: !plan.active,
    };
  },
};
