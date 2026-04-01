'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFilteredPlans } from '@/features/plans/utils/get-filtered-plans';
import {
  formatPlanStatus,
  getPlanProgramBadgeVariant,
  getPlanStatusBadgeVariant,
} from '@/lib/plan';
import { formatCurrency } from '@/lib/utils';
import { formatMemberPlan, formatMemberProgram } from '@/lib/member';
import { usePlanStore } from '@/store/use-plan-store';
import type { MemberProgram } from '@/types/member';

const programOrder: MemberProgram[] = ['mma', 'calisthenics', 'pt'];

export function PlansGrid() {
  const {
    plans,
    search,
    programFilter,
    durationFilter,
    statusFilter,
    togglePlanStatus,
  } = usePlanStore();

  const filteredPlans = getFilteredPlans({
    plans,
    search,
    programFilter,
    durationFilter,
    statusFilter,
  });

  const groupedPlans = programOrder
    .map((program) => ({
      program,
      items: filteredPlans.filter((plan) => plan.program === program),
    }))
    .filter((group) => group.items.length > 0);

  if (groupedPlans.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-[var(--muted)]">
          No plans match the current filters.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {groupedPlans.map((group) => (
        <div key={group.program} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                {formatMemberProgram(group.program)}
              </h2>
              <p className="text-sm text-[var(--muted)]">
                {group.items.length.toLocaleString('en-IN')} plans configured
              </p>
            </div>
            <Badge variant={getPlanProgramBadgeVariant(group.program)}>
              {formatMemberProgram(group.program)}
            </Badge>
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            {group.items.map((plan) => (
              <Card key={plan.id} className="h-full">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle>{plan.name}</CardTitle>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {plan.description ?? 'Admin-ready pricing package'}
                      </p>
                    </div>

                    <Badge variant={getPlanStatusBadgeVariant(plan.active)}>
                      {formatPlanStatus(plan.active)}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant={getPlanProgramBadgeVariant(plan.program)}>
                      {formatMemberProgram(plan.program)}
                    </Badge>
                    <Badge variant="neutral">{formatMemberPlan(plan.duration)}</Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <div className="rounded-xl border border-[var(--border)] bg-white/[0.02] p-4">
                    <p className="text-sm text-[var(--muted)]">Price</p>
                    <p className="mt-2 text-2xl font-semibold tracking-tight">
                      {formatCurrency(plan.price)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">Features</p>
                    <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {plan.tags.map((tag) => (
                      <Badge key={tag} variant="neutral">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      variant={plan.active ? 'ghost' : 'secondary'}
                      onClick={() => togglePlanStatus(plan.id)}
                    >
                      {plan.active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default PlansGrid;
