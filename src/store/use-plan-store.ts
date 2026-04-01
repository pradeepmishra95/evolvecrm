import { create } from 'zustand';
import { toast } from 'sonner';
import { mockPlans } from '@/data/mock/plans';
import {
  plansService,
  type CreatePlanInput,
} from '@/features/plans/services/plans-service';
import type { MemberPlan, MemberProgram } from '@/types/member';
import type { Plan } from '@/types/plan';

interface PlanStoreState {
  plans: Plan[];
  search: string;
  programFilter: 'all' | MemberProgram;
  durationFilter: 'all' | MemberPlan;
  statusFilter: 'all' | 'active' | 'inactive';
  setSearch: (value: string) => void;
  setProgramFilter: (value: 'all' | MemberProgram) => void;
  setDurationFilter: (value: 'all' | MemberPlan) => void;
  setStatusFilter: (value: 'all' | 'active' | 'inactive') => void;
  createPlan: (input: CreatePlanInput) => void;
  togglePlanStatus: (id: string) => void;
}

export const usePlanStore = create<PlanStoreState>((set) => ({
  plans: mockPlans,
  search: '',
  programFilter: 'all',
  durationFilter: 'all',
  statusFilter: 'all',

  setSearch: (value) => set({ search: value }),
  setProgramFilter: (value) => set({ programFilter: value }),
  setDurationFilter: (value) => set({ durationFilter: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),

  createPlan: (input) =>
    set((state) => {
      const newPlan = plansService.create(input);
      toast.success('Plan added');

      return {
        plans: [newPlan, ...state.plans],
      };
    }),

  togglePlanStatus: (id) =>
    set((state) => {
      const existing = state.plans.find((plan) => plan.id === id);
      if (!existing) return state;

      toast.success(existing.active ? 'Plan moved to inactive' : 'Plan activated');

      return {
        plans: state.plans.map((plan) =>
          plan.id === id ? plansService.toggleStatus(plan) : plan
        ),
      };
    }),
}));
