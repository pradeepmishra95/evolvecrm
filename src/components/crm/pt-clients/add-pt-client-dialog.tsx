'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useMemberStore } from '@/store/use-member-store';
import { usePTClientStore } from '@/store/use-pt-client-store';

const addPTClientSchema = z.object({
  memberId: z.string().min(1, 'Member is required'),
  trainerName: z.string().min(2, 'Trainer name is required'),
  packageName: z.string().min(2, 'Package name is required'),
  sessionsTotal: z.coerce.number().min(1, 'Sessions total must be at least 1'),
  sessionsLeft: z.coerce.number().min(0, 'Sessions left cannot be negative'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  nextSessionAt: z.string().optional(),
  status: z.enum(['active', 'completed', 'expired']),
});

type AddPTClientFormValues = z.infer<typeof addPTClientSchema>;
type AddPTClientFormInput = z.input<typeof addPTClientSchema>;

export function AddPTClientDialog() {
  const [open, setOpen] = React.useState(false);
  const members = useMemberStore((state) => state.members);
  const createPTClientAsync = usePTClientStore((state) => state.createPTClientAsync);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddPTClientFormInput, unknown, AddPTClientFormValues>({
    resolver: zodResolver(addPTClientSchema),
    defaultValues: {
      memberId: '',
      trainerName: '',
      packageName: '12 Sessions',
      sessionsTotal: 12,
      sessionsLeft: 12,
      startDate: '',
      endDate: '',
      nextSessionAt: '',
      status: 'active',
    },
  });

  const onSubmit = async (values: AddPTClientFormValues) => {
    await createPTClientAsync(values);
    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add PT Client
      </Button>

      <Dialog open={open} onOpenChange={setOpen} title="Create PT Client">
        {open ? (
          <div className="mt-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div className="space-y-2 md:col-span-2">
                <label htmlFor="memberId" className="text-sm font-medium">
                  Member
                </label>
                <Select id="memberId" {...register('memberId')}>
                  <option value="" className="bg-[var(--panel)] text-[var(--text)]">
                    Select member
                  </option>
                  {members.map((member) => (
                    <option
                      key={member.id}
                      value={member.id}
                      className="bg-[var(--panel)] text-[var(--text)]"
                    >
                      {member.name} - {member.phone}
                    </option>
                  ))}
                </Select>
                {errors.memberId ? (
                  <p className="text-xs text-[var(--danger)]">{errors.memberId.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="trainerName" className="text-sm font-medium">
                  Trainer Name
                </label>
                <Input id="trainerName" {...register('trainerName')} />
                {errors.trainerName ? (
                  <p className="text-xs text-[var(--danger)]">{errors.trainerName.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="packageName" className="text-sm font-medium">
                  Package Name
                </label>
                <Input id="packageName" {...register('packageName')} />
                {errors.packageName ? (
                  <p className="text-xs text-[var(--danger)]">{errors.packageName.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="sessionsTotal" className="text-sm font-medium">
                  Sessions Total
                </label>
                <Input id="sessionsTotal" type="number" {...register('sessionsTotal')} />
              </div>

              <div className="space-y-2">
                <label htmlFor="sessionsLeft" className="text-sm font-medium">
                  Sessions Left
                </label>
                <Input id="sessionsLeft" type="number" {...register('sessionsLeft')} />
              </div>

              <div className="space-y-2">
                <label htmlFor="startDate" className="text-sm font-medium">
                  Start Date
                </label>
                <Input id="startDate" type="date" {...register('startDate')} />
                {errors.startDate ? (
                  <p className="text-xs text-[var(--danger)]">{errors.startDate.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="endDate" className="text-sm font-medium">
                  End Date
                </label>
                <Input id="endDate" type="date" {...register('endDate')} />
                {errors.endDate ? (
                  <p className="text-xs text-[var(--danger)]">{errors.endDate.message}</p>
                ) : null}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label htmlFor="nextSessionAt" className="text-sm font-medium">
                  Next Session
                </label>
                <Input id="nextSessionAt" type="datetime-local" {...register('nextSessionAt')} />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label htmlFor="status" className="text-sm font-medium">
                  Status
                </label>
                <Select id="status" {...register('status')}>
                  <option value="active" className="bg-[var(--panel)] text-[var(--text)]">
                    Active
                  </option>
                  <option value="completed" className="bg-[var(--panel)] text-[var(--text)]">
                    Completed
                  </option>
                  <option value="expired" className="bg-[var(--panel)] text-[var(--text)]">
                    Expired
                  </option>
                </Select>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  Save PT Client
                </Button>
              </div>
            </form>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
