import Link from 'next/link';
import { ArrowRight, Plus, UserPlus, Users, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const actions = [
  {
    label: 'Add Lead',
    description: 'Capture new enquiries and assign them instantly.',
    href: '/leads',
    icon: Plus,
    helper: 'Sales',
  },
  {
    label: 'Add Member',
    description: 'Start a new membership entry from the front desk.',
    href: '/members',
    icon: UserPlus,
    helper: 'Admissions',
  },
  {
    label: 'Mark Attendance',
    description: 'Move quickly through today’s check-ins.',
    href: '/attendance',
    icon: Users,
    helper: 'Ops',
  },
  {
    label: 'Record Payment',
    description: 'Update cashiering and dues status from one place.',
    href: '/payments',
    icon: Wallet,
    helper: 'Finance',
  },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>
          High-frequency actions used across reception, sales, and operations.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.label}
              href={action.href}
              className="group rounded-2xl border border-[var(--border)] bg-white/[0.03] p-4 transition hover:border-[var(--primary)] hover:bg-white/[0.05]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(212,175,55,0.12)] text-[var(--primary)]">
                  <Icon className="h-5 w-5" />
                </div>
                <Badge variant="neutral">{action.helper}</Badge>
              </div>

              <div className="mt-4">
                <p className="text-sm font-semibold">{action.label}</p>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {action.description}
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--primary)]">
                Open
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </CardContent>
    </Card>
  );
}
