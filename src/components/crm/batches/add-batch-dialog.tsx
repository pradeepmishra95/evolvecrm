'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useBatchStore } from '@/store/use-batch-store';
import { batchTypes } from '@/types/batch';
import type { BatchType } from '@/types/batch';

interface AddBatchFormValues {
  name: string;
  timeSlot: string;
  coach: string;
  capacity: number;
  enrolledCount: number;
  type: BatchType;
  days: string;
  active: 'active' | 'inactive';
}

function parseDays(value: string) {
  return value
    .split(',')
    .map((day) => day.trim())
    .filter(Boolean);
}

export function AddBatchDialog() {
  const [open, setOpen] = React.useState(false);
  const createBatch = useBatchStore((state) => state.createBatch);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddBatchFormValues>({
    defaultValues: {
      name: '',
      timeSlot: '7:00 AM - 8:00 AM',
      coach: '',
      capacity: 20,
      enrolledCount: 0,
      type: 'morning',
      days: 'Mon, Wed, Fri',
      active: 'active',
    },
  });

  const onSubmit = async (values: AddBatchFormValues) => {
    createBatch({
      name: values.name,
      timeSlot: values.timeSlot,
      coach: values.coach,
      capacity: Number(values.capacity),
      enrolledCount: Number(values.enrolledCount),
      type: values.type,
      days: parseDays(values.days),
      active: values.active === 'active',
    });

    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Batch
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Create Batch"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Set up a new operational batch for classes, kids programs, or PT groups.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="batch-name">Batch Name</Label>
              <Input
                id="batch-name"
                placeholder="MMA Beginners"
                {...register('name', { required: 'Batch name is required' })}
              />
              {errors.name ? (
                <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch-time-slot">Time Slot</Label>
              <Input
                id="batch-time-slot"
                placeholder="7:00 AM - 8:00 AM"
                {...register('timeSlot', { required: 'Time slot is required' })}
              />
              {errors.timeSlot ? (
                <p className="text-xs text-[var(--danger)]">{errors.timeSlot.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch-coach">Coach</Label>
              <Input
                id="batch-coach"
                placeholder="Coach name"
                {...register('coach', { required: 'Coach name is required' })}
              />
              {errors.coach ? (
                <p className="text-xs text-[var(--danger)]">{errors.coach.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch-type">Type</Label>
              <Select id="batch-type" {...register('type')}>
                {batchTypes.map((type) => (
                  <option
                    key={type}
                    value={type}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {type === 'pt'
                      ? 'PT'
                      : type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch-capacity">Capacity</Label>
              <Input
                id="batch-capacity"
                type="number"
                {...register('capacity', {
                  required: 'Capacity is required',
                  valueAsNumber: true,
                })}
              />
              {errors.capacity ? (
                <p className="text-xs text-[var(--danger)]">{errors.capacity.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="batch-enrolled">Enrolled Count</Label>
              <Input
                id="batch-enrolled"
                type="number"
                {...register('enrolledCount', {
                  required: 'Enrolled count is required',
                  valueAsNumber: true,
                })}
              />
              {errors.enrolledCount ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.enrolledCount.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="batch-days">Days</Label>
              <Textarea
                id="batch-days"
                placeholder="Mon, Wed, Fri"
                {...register('days', { required: 'Days are required' })}
              />
              {errors.days ? (
                <p className="text-xs text-[var(--danger)]">{errors.days.message}</p>
              ) : null}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="batch-status">Status</Label>
              <Select id="batch-status" {...register('active')}>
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
              Save Batch
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddBatchDialog;
