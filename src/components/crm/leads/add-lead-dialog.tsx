'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useLeadStore } from '@/store/use-lead-store';
import type { LeadSource, LeadStage } from '@/types/lead';

interface FormValues {
  name: string;
  phone: string;
  source: LeadSource;
  stage?: LeadStage;
  assignedTo?: string;
  followUpDate?: string;
  notes?: string;
}

export function AddLeadDialog() {
  const [open, setOpen] = React.useState(false);
  const createLeadAsync = useLeadStore((state) => state.createLeadAsync);

  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { source: 'instagram' },
  });

  const onSubmit = async (values: FormValues) => {
    await createLeadAsync(values);
    reset();
    setOpen(false);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="primary">
        New Lead
      </Button>

      <Dialog open={open} onOpenChange={(v) => setOpen(Boolean(v))} title="Add Lead">
        <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="text-sm">Name</label>
            <Input {...register('name', { required: true })} />
          </div>

          <div>
            <label className="text-sm">Phone</label>
            <Input {...register('phone', { required: true })} />
          </div>

          <div>
            <label className="text-sm">Source</label>
            <Select {...register('source')}>
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="website">Website</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="walk-in">Walk-in</option>
            </Select>
          </div>

          <div>
            <label className="text-sm">Notes</label>
            <Textarea {...register('notes')} />
          </div>

          <div className="flex justify-end">
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddLeadDialog;
