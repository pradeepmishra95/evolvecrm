"use client";

import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { useSettingsStore } from '@/store/use-settings-store';
import { Badge } from '@/components/ui/badge';
import {
  formatStaffRole,
  getStaffRoleBadgeVariant,
  getStaffStatusBadgeVariant,
} from '@/lib/staff';
import { staffRoles, type StaffUser } from '@/types/settings';
import type { CreateStaffInput } from '@/features/settings/services/settings-service';

export default function StaffSettings() {
  const staff = useSettingsStore((state) => state.staff);
  const createStaff = useSettingsStore((state) => state.createStaff);

  const { register, handleSubmit, reset } = useForm<CreateStaffInput>({
    defaultValues: { name: '', email: '', phone: '', role: 'coach' },
  });

  function onSubmit(values: CreateStaffInput) {
    createStaff(values);
    reset();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Name</Label>
          <Input {...register('name')} />
        </div>
        <div>
          <Label>Email</Label>
          <Input {...register('email')} />
        </div>
        <div>
          <Label>Phone</Label>
          <Input {...register('phone')} />
        </div>
        <div>
          <Label>Role</Label>
          <Select {...register('role')}>
            {staffRoles.map((role) => (
              <option
                key={role}
                value={role}
                className="bg-[var(--panel)] text-[var(--text)]"
              >
                {formatStaffRole(role)}
              </option>
            ))}
          </Select>
        </div>

        <div className="pt-2 md:col-span-2">
          <Button type="submit">Add Staff</Button>
        </div>
      </form>

      <div className="grid gap-4 xl:grid-cols-2">
        {staff.map((st: StaffUser) => (
          <div
            key={st.id}
            className="rounded-xl border border-[var(--border)] bg-white/[0.03] p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{st.name}</div>
                <div className="text-sm text-[var(--muted)]">{st.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={getStaffRoleBadgeVariant(st.role)}>
                  {formatStaffRole(st.role)}
                </Badge>
                <Badge variant={getStaffStatusBadgeVariant(st.status)}>
                  {st.status}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
