'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useStaffStore } from '@/store/use-staff-store';

export function StaffStats() {
  const staff = useStaffStore((state) => state.staff);

  const clientFacing = staff.filter(
    (member) => member.role === 'sales' || member.role === 'reception'
  ).length;

  const items = [
    { label: 'Total Staff', value: staff.length.toLocaleString('en-IN') },
    {
      label: 'Active Staff',
      value: staff.filter((member) => member.status === 'active').length.toLocaleString('en-IN'),
    },
    {
      label: 'Coaches',
      value: staff.filter((member) => member.role === 'coach').length.toLocaleString('en-IN'),
    },
    { label: 'Client-Facing Team', value: clientFacing.toLocaleString('en-IN') },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default StaffStats;
