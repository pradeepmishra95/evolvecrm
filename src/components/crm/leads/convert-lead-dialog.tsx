'use client';

import * as React from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useLeadStore } from '@/store/use-lead-store';
import { useMemberStore } from '@/store/use-member-store';
import type { Lead } from '@/types/lead';
import type { MemberPlan, MemberProgram } from '@/types/member';

const convertLeadSchema = z.object({
  program: z.enum(['mma', 'calisthenics', 'pt']),
  plan: z.enum(['monthly', 'quarterly', 'half-yearly']),
  price: z.coerce.number().min(1, 'Price must be greater than 0'),
  joinDate: z.string().min(1, 'Join date is required'),
  expiryDate: z.string().min(1, 'Expiry date is required'),
});

type ConvertLeadFormValues = z.infer<typeof convertLeadSchema>;
type ConvertLeadFormInput = z.input<typeof convertLeadSchema>;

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

interface ConvertLeadDialogProps {
  lead: Lead;
}

export function ConvertLeadDialog({ lead }: ConvertLeadDialogProps) {
  const [open, setOpen] = React.useState(false);
  const updateLeadAsync = useLeadStore((state) => state.updateLeadAsync);
  const setSelectedLeadId = useLeadStore((state) => state.setSelectedLeadId);
  const convertLeadToMember = useMemberStore((state) => state.convertLeadToMember);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConvertLeadFormInput, unknown, ConvertLeadFormValues>({
    resolver: zodResolver(convertLeadSchema),
    defaultValues: {
      program: 'mma',
      plan: 'monthly',
      price: 4999,
      joinDate: '',
      expiryDate: '',
    },
  });

  const onSubmit = async (values: ConvertLeadFormValues) => {
    await convertLeadToMember({
      lead: {
        name: lead.name,
        phone: lead.phone,
      },
      membership: {
        program: values.program,
        plan: values.plan,
        price: values.price,
        joinDate: values.joinDate,
        expiryDate: values.expiryDate,
        status: 'active',
      },
    });

    await updateLeadAsync({
      id: lead.id,
      stage: 'converted',
    });
    setSelectedLeadId(null);
    reset();
    setOpen(false);
  };

  const isAlreadyConverted = lead.stage === 'converted';

  return (
    <Dialog open={open} onOpenChange={setOpen} title="Convert Lead to Member">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ArrowRightLeft className="h-4 w-4" />}
          onClick={() => setOpen(true)}
          disabled={isAlreadyConverted}
        >
          Convert
        </Button>
      </div>

      {open ? (
        <div className="mt-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Lead Name</label>
              <Input value={lead.name} readOnly />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Phone</label>
              <Input value={lead.phone} readOnly />
            </div>

            <div className="space-y-2">
              <label htmlFor="program" className="text-sm font-medium">Program</label>
              <Select id="program" {...register('program')}>
                {programOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="plan" className="text-sm font-medium">Plan</label>
              <Select id="plan" {...register('plan')}>
                {planOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="price" className="text-sm font-medium">Price</label>
              <Input id="price" type="number" {...register('price')} />
              {errors.price ? <p className="text-xs text-[var(--danger)]">{errors.price.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="joinDate" className="text-sm font-medium">Join Date</label>
              <Input id="joinDate" type="date" {...register('joinDate')} />
              {errors.joinDate ? <p className="text-xs text-[var(--danger)]">{errors.joinDate.message}</p> : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="expiryDate" className="text-sm font-medium">Expiry Date</label>
              <Input id="expiryDate" type="date" {...register('expiryDate')} />
              {errors.expiryDate ? <p className="text-xs text-[var(--danger)]">{errors.expiryDate.message}</p> : null}
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" isLoading={isSubmitting} disabled={isAlreadyConverted}>Confirm Conversion</Button>
            </div>
          </form>
        </div>
      ) : null}
    </Dialog>
  );
}

export default ConvertLeadDialog;
