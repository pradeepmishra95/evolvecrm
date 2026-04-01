'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTrialStore } from '@/store/use-trial-store';
import { trialSources } from '@/types/trial';
import type { MemberProgram } from '@/types/member';
import type { TrialSource } from '@/types/trial';

interface AddTrialFormValues {
  name: string;
  phone: string;
  program: MemberProgram;
  trialDate: string;
  timeSlot: string;
  assignedCoach: string;
  source: TrialSource;
  notes?: string;
}

const programOptions: Array<{ label: string; value: MemberProgram }> = [
  { label: 'MMA', value: 'mma' },
  { label: 'Calisthenics', value: 'calisthenics' },
  { label: 'Personal Training', value: 'pt' },
];

export function AddTrialDialog() {
  const [open, setOpen] = React.useState(false);
  const createTrialAsync = useTrialStore((state) => state.createTrialAsync);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddTrialFormValues>({
    defaultValues: {
      name: '',
      phone: '',
      program: 'mma',
      trialDate: new Date().toISOString().slice(0, 10),
      timeSlot: '7:00 AM',
      assignedCoach: '',
      source: 'instagram',
      notes: '',
    },
  });

  const onSubmit = async (values: AddTrialFormValues) => {
    await createTrialAsync(values);
    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Trial
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Create Trial Booking"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Capture a new trial booking and assign it to a coach for follow-up.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="trial-name">Full Name</Label>
              <Input
                id="trial-name"
                placeholder="Enter prospect name"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name ? (
                <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="trial-phone">Phone</Label>
              <Input
                id="trial-phone"
                placeholder="Enter phone number"
                {...register('phone', { required: 'Phone is required' })}
              />
              {errors.phone ? (
                <p className="text-xs text-[var(--danger)]">{errors.phone.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="trial-program">Program</Label>
              <Select
                id="trial-program"
                {...register('program', { required: 'Program is required' })}
              >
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
              <Label htmlFor="trial-date">Trial Date</Label>
              <Input
                id="trial-date"
                type="date"
                {...register('trialDate', { required: 'Date is required' })}
              />
              {errors.trialDate ? (
                <p className="text-xs text-[var(--danger)]">{errors.trialDate.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="trial-time-slot">Time Slot</Label>
              <Input
                id="trial-time-slot"
                placeholder="7:00 AM"
                {...register('timeSlot', { required: 'Time slot is required' })}
              />
              {errors.timeSlot ? (
                <p className="text-xs text-[var(--danger)]">{errors.timeSlot.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="trial-coach">Assigned Coach</Label>
              <Input
                id="trial-coach"
                placeholder="Coach name"
                {...register('assignedCoach', { required: 'Coach is required' })}
              />
              {errors.assignedCoach ? (
                <p className="text-xs text-[var(--danger)]">{errors.assignedCoach.message}</p>
              ) : null}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="trial-source">Lead Source</Label>
              <Select id="trial-source" {...register('source')}>
                {trialSources.map((source) => (
                  <option
                    key={source}
                    value={source}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {source === 'walk-in'
                      ? 'Walk-in'
                      : source.charAt(0).toUpperCase() + source.slice(1)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="trial-notes">Notes</Label>
              <Textarea
                id="trial-notes"
                placeholder="Add booking context, preferences, or reminders"
                {...register('notes')}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Trial
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddTrialDialog;
