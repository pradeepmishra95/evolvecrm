'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useStaffStore } from '@/store/use-staff-store';
import { staffAreas } from '@/types/staff';
import type { StaffRole } from '@/types/settings';
import type { StaffArea, StaffStatus } from '@/types/staff';

interface AddStaffFormValues {
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  assignedArea: StaffArea;
  status: StaffStatus;
}

const roleOptions: Array<{ label: string; value: StaffRole }> = [
  { label: 'Admin', value: 'admin' },
  { label: 'Sales', value: 'sales' },
  { label: 'Coach', value: 'coach' },
  { label: 'Reception', value: 'reception' },
];

export function AddStaffDialog() {
  const [open, setOpen] = React.useState(false);
  const createStaffMember = useStaffStore((state) => state.createStaffMember);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddStaffFormValues>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'coach',
      assignedArea: 'MMA Floor',
      status: 'active',
    },
  });

  const onSubmit = async (values: AddStaffFormValues) => {
    createStaffMember(values);
    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Staff
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Add Staff Member"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Add a team member and assign the primary area they handle inside the gym.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="staff-name">Full Name</Label>
              <Input
                id="staff-name"
                placeholder="Enter full name"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name ? (
                <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-email">Email</Label>
              <Input
                id="staff-email"
                type="email"
                placeholder="Enter email"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email ? (
                <p className="text-xs text-[var(--danger)]">{errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-phone">Phone</Label>
              <Input
                id="staff-phone"
                placeholder="Enter phone number"
                {...register('phone', { required: 'Phone is required' })}
              />
              {errors.phone ? (
                <p className="text-xs text-[var(--danger)]">{errors.phone.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-role">Role</Label>
              <Select id="staff-role" {...register('role')}>
                {roleOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-area">Assigned Area</Label>
              <Select id="staff-area" {...register('assignedArea')}>
                {staffAreas.map((area) => (
                  <option
                    key={area}
                    value={area}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {area}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-status">Status</Label>
              <Select id="staff-status" {...register('status')}>
                <option value="active" className="bg-[var(--panel)] text-[var(--text)]">
                  Active
                </option>
                <option value="inactive" className="bg-[var(--panel)] text-[var(--text)]">
                  Inactive
                </option>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Staff
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddStaffDialog;
