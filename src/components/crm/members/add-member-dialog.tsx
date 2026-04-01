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
import type { MemberPlan, MemberProgram } from '@/types/member';

const addMemberSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Phone must be at least 10 digits').max(15, 'Phone is too long'),
  program: z.enum(['mma', 'calisthenics', 'pt']),
  plan: z.enum(['monthly', 'quarterly', 'half-yearly']),
  price: z.coerce.number().min(1, 'Price must be greater than 0'),
  joinDate: z.string().min(1, 'Join date is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
});

type AddMemberFormValues = z.infer<typeof addMemberSchema>;
type AddMemberFormInput = z.input<typeof addMemberSchema>;

const programOptions: Array<{ label: string; value: MemberProgram }> = [
  { label: 'MMA', value: 'mma' },
  { label: 'Calisthenics', value: 'calisthenics' },
  { label: 'Personal Training', value: 'pt' },
];

const planOptions: Array<{ label: string; value: MemberPlan }> = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Quarterly', value: 'quarterly' },
  { label: 'Half-Yearly', value: 'half-yearly' },
];

export function AddMemberDialog() {
  const createMemberAsync = useMemberStore((state) => state.createMemberAsync);
  const [open, setOpen] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddMemberFormInput, unknown, AddMemberFormValues>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: {
      name: '',
      phone: '',
      program: 'mma',
      plan: 'monthly',
      price: 4999,
      joinDate: '',
      expiryDate: '',
    },
  });

  const onSubmit = async (values: AddMemberFormValues) => {
    await createMemberAsync({
      name: values.name,
      phone: values.phone,
      program: values.program,
      plan: values.plan,
      price: values.price,
      joinDate: values.joinDate,
      expiryDate: values.expiryDate,
      status: 'active',
    });

    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Member
      </Button>

      <Dialog open={open} onOpenChange={(v) => setOpen(Boolean(v))} title="Create New Member">
        <div className="mb-2 text-sm text-[var(--muted)]">Add a paid or active member into the CRM.</div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">Full Name</label>
              <Input id="name" placeholder="Enter full name" {...register('name')} />
              {errors.name ? <p className="text-xs text-[var(--danger)]">{errors.name.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium">Phone</label>
              <Input id="phone" placeholder="Enter phone number" {...register('phone')} />
              {errors.phone ? <p className="text-xs text-[var(--danger)]">{errors.phone.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="program" className="text-sm font-medium">Program</label>
              <Select id="program" {...register('program')}>
                {programOptions.map((option) => (
                  <option key={option.value} value={option.value} className="bg-[var(--panel)] text-[var(--text)]">
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="plan" className="text-sm font-medium">Plan</label>
              <Select id="plan" {...register('plan')}>
                {planOptions.map((option) => (
                  <option key={option.value} value={option.value} className="bg-[var(--panel)] text-[var(--text)]">
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="price" className="text-sm font-medium">Price</label>
              <Input id="price" type="number" placeholder="Enter amount" {...register('price')} />
              {errors.price ? <p className="text-xs text-[var(--danger)]">{errors.price.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="joinDate" className="text-sm font-medium">Join Date</label>
              <Input id="joinDate" type="date" {...register('joinDate')} />
              {errors.joinDate ? <p className="text-xs text-[var(--danger)]">{errors.joinDate.message}</p> : null}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label htmlFor="expiryDate" className="text-sm font-medium">Expiry Date</label>
              <Input id="expiryDate" type="date" {...register('expiryDate')} />
              {errors.expiryDate ? <p className="text-xs text-[var(--danger)]">{errors.expiryDate.message}</p> : null}
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Save Member</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddMemberDialog;
