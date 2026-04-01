'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { usePaymentStore } from '@/store/use-payment-store';
import { paymentMethods, paymentStatuses } from '@/types/payment';
import type { PaymentMethod, PaymentStatus } from '@/types/payment';

interface AddPaymentFormValues {
  memberName: string;
  phone: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paymentDate: string;
  reference?: string;
  notes?: string;
}

export function AddPaymentDialog() {
  const [open, setOpen] = React.useState(false);
  const createPaymentAsync = usePaymentStore((state) => state.createPaymentAsync);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddPaymentFormValues>({
    defaultValues: {
      memberName: '',
      phone: '',
      amount: 4999,
      method: 'upi',
      status: 'paid',
      paymentDate: new Date().toISOString().slice(0, 10),
      reference: '',
      notes: '',
    },
  });

  const onSubmit = async (values: AddPaymentFormValues) => {
    await createPaymentAsync({
      ...values,
      amount: Number(values.amount),
    });

    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Record Payment
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Record Payment"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Add a payment collection entry for cashiering and finance visibility.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="payment-member-name">Member</Label>
              <Input
                id="payment-member-name"
                placeholder="Enter member name"
                {...register('memberName', { required: 'Member name is required' })}
              />
              {errors.memberName ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.memberName.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-phone">Phone</Label>
              <Input
                id="payment-phone"
                placeholder="Enter phone number"
                {...register('phone', { required: 'Phone number is required' })}
              />
              {errors.phone ? (
                <p className="text-xs text-[var(--danger)]">{errors.phone.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-amount">Amount</Label>
              <Input
                id="payment-amount"
                type="number"
                {...register('amount', {
                  required: 'Amount is required',
                  valueAsNumber: true,
                })}
              />
              {errors.amount ? (
                <p className="text-xs text-[var(--danger)]">{errors.amount.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-date">Date</Label>
              <Input
                id="payment-date"
                type="date"
                {...register('paymentDate', { required: 'Date is required' })}
              />
              {errors.paymentDate ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.paymentDate.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-method">Method</Label>
              <Select id="payment-method" {...register('method')}>
                {paymentMethods.map((method) => (
                  <option
                    key={method}
                    value={method}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {method.toUpperCase()}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-status">Status</Label>
              <Select id="payment-status" {...register('status')}>
                {paymentStatuses.map((status) => (
                  <option
                    key={status}
                    value={status}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-reference">Reference</Label>
              <Input
                id="payment-reference"
                placeholder="UPI ref, cashier note, or receipt ID"
                {...register('reference')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-notes">Notes</Label>
              <Textarea
                id="payment-notes"
                placeholder="Optional payment notes"
                {...register('notes')}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Payment
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddPaymentDialog;
