import { mockMembershipPlans } from '@/data/mock/settings';
import type { Plan } from '@/types/plan';

const seededPlans: Plan[] = mockMembershipPlans.map((plan) => {
  if (plan.id === 'plan_1') {
    return {
      ...plan,
      features: ['12 coached classes', 'Locker access', 'Basic assessments'],
      tags: ['Popular', 'Starter'],
      description: 'Ideal for new MMA members starting with a structured routine.',
    };
  }

  if (plan.id === 'plan_2') {
    return {
      ...plan,
      features: ['Unlimited regular classes', 'Priority event booking', 'Progress review'],
      tags: ['High Retention', 'Value Pack'],
      description: 'Longer commitment plan built for consistency and better retention.',
    };
  }

  return {
    ...plan,
    features: ['12 PT sessions', 'Trainer review', 'Body composition check'],
    tags: ['PT', 'Premium'],
    description: 'High-touch PT plan for one-on-one coaching and progress tracking.',
  };
});

export const mockPlans: Plan[] = [
  ...seededPlans,
  {
    id: 'plan_4',
    name: 'Calisthenics Monthly',
    program: 'calisthenics',
    duration: 'monthly',
    price: 4499,
    active: true,
    features: ['12 coached sessions', 'Mobility warm-ups', 'Skill progression sheet'],
    tags: ['Beginner Friendly', 'Mobility'],
    description: 'Built for members focusing on strength, mobility, and bodyweight control.',
  },
  {
    id: 'plan_5',
    name: 'Calisthenics Half-Yearly',
    program: 'calisthenics',
    duration: 'half-yearly',
    price: 22999,
    active: true,
    features: ['Unlimited classes', 'Quarterly assessments', 'Weekend workshops'],
    tags: ['Best Seller', 'Retention'],
    description: 'Long-duration package for committed calisthenics members.',
  },
  {
    id: 'plan_6',
    name: 'PT Transformation',
    program: 'pt',
    duration: 'quarterly',
    price: 35999,
    active: false,
    features: ['36 PT sessions', 'Nutrition check-ins', 'Weekly coach review'],
    tags: ['Paused', 'Premium'],
    description: 'Transformation-focused PT program for intensive coaching.',
  },
];
