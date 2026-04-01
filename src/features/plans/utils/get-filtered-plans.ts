import type { MemberPlan, MemberProgram } from '@/types/member';
import type { Plan } from '@/types/plan';

interface GetFilteredPlansInput {
  plans: Plan[];
  search: string;
  programFilter: 'all' | MemberProgram;
  durationFilter: 'all' | MemberPlan;
  statusFilter: 'all' | 'active' | 'inactive';
}

export function getFilteredPlans({
  plans,
  search,
  programFilter,
  durationFilter,
  statusFilter,
}: GetFilteredPlansInput) {
  const query = search.trim().toLowerCase();

  return plans.filter((plan) => {
    const matchesSearch =
      query.length === 0 ||
      plan.name.toLowerCase().includes(query) ||
      plan.tags.some((tag) => tag.toLowerCase().includes(query)) ||
      plan.features.some((feature) => feature.toLowerCase().includes(query));

    const matchesProgram =
      programFilter === 'all' || plan.program === programFilter;
    const matchesDuration =
      durationFilter === 'all' || plan.duration === durationFilter;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? plan.active : !plan.active);

    return matchesSearch && matchesProgram && matchesDuration && matchesStatus;
  });
}
