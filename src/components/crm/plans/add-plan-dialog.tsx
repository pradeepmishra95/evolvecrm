'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { usePlanStore } from '@/store/use-plan-store';
import type { MemberPlan, MemberProgram } from '@/types/member';

interface AddPlanFormValues {
  name: string;
  program: MemberProgram;
  duration: MemberPlan;
  price: number;
  description?: string;
  features: string;
  tags: string;
  active: 'active' | 'inactive';
}

const programOptions: Array<{ label: string; value: MemberProgram }> = [
  { label: 'MMA', value: 'mma' },
  { label: 'Calisthenics', value: 'calisthenics' },
  { label: 'Personal Training', value: 'pt' },
];

const durationOptions: Array<{ label: string; value: MemberPlan }> = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Half-Yearly', value: 'half-yearly' },
];

function parseCsvValues(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AddPlanDialog() {
  const [open, setOpen] = React.useState(false);
  const createPlan = usePlanStore((state) => state.createPlan);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddPlanFormValues>({
    defaultValues: {
      name: '',
      program: 'mma',
      duration: 'monthly',
      price: 4999,
      description: '',
      features: '',
      tags: '',
      active: 'active',
    },
  });

  const onSubmit = async (values: AddPlanFormValues) => {
    createPlan({
      name: values.name,
      program: values.program,
      duration: values.duration,
      price: Number(values.price),
      description: values.description,
      features: parseCsvValues(values.features),
      tags: parseCsvValues(values.tags),
      active: values.active === 'active',
    });

    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Plan
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Create Membership Plan"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Add a pricing plan for internal sales, front-desk, and admin teams.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="plan-name">Plan Name</Label>
              <Input
                id="plan-name"
                placeholder="MMA Monthly"
                {...register('name', { required: 'Plan name is required' })}
              />
              {errors.name ? (
                <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-price">Price</Label>
              <Input
                id="plan-price"
                type="number"
                {...register('price', {
                  required: 'Price is required',
                  valueAsNumber: true,
                })}
              />
              {errors.price ? (
                <p className="text-xs text-[var(--danger)]">{errors.price.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-program">Program</Label>
              <Select id="plan-program" {...register('program')}>
                {programOptions.map((option) => (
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
              <Label htmlFor="plan-duration">Duration</Label>
              <Select id="plan-duration" {...register('duration')}>
                {durationOptions.map((option) => (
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

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="plan-description">Description</Label>
              <Textarea
                id="plan-description"
                placeholder="Internal notes about positioning, usage, or sales context"
                {...register('description')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-features">Features</Label>
              <Textarea
                id="plan-features"
                placeholder="12 classes, Locker access, Review session"
                {...register('features', { required: 'At least one feature is required' })}
              />
              {errors.features ? (
                <p className="text-xs text-[var(--danger)]">{errors.features.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan-tags">Tags</Label>
              <Textarea
                id="plan-tags"
                placeholder="Popular, Starter, Premium"
                {...register('tags')}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="plan-status">Status</Label>
              <Select id="plan-status" {...register('active')}>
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
              Save Plan
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddPlanDialog;
