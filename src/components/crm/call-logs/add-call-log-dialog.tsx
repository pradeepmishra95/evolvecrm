'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCallLogStore } from '@/store/use-call-log-store';
import { callDirections, callSources, callStatuses } from '@/types/call-log';
import type { CallDirection, CallSource, CallStatus } from '@/types/call-log';
import {
  formatCallDirection,
  formatCallStatus,
  formatCommunicationChannel,
} from '@/lib/communication';

interface AddCallLogFormValues {
  contactName: string;
  phone: string;
  direction: CallDirection;
  status: CallStatus;
  durationSeconds: number;
  assignedStaff: string;
  timestamp: string;
  source?: CallSource;
  notes?: string;
}

export function AddCallLogDialog() {
  const [open, setOpen] = React.useState(false);
  const createCallLog = useCallLogStore((state) => state.createCallLog);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddCallLogFormValues>({
    defaultValues: {
      contactName: '',
      phone: '',
      direction: 'incoming',
      status: 'answered',
      durationSeconds: 180,
      assignedStaff: 'Reception Desk',
      timestamp: new Date().toISOString().slice(0, 16),
      source: 'website',
      notes: '',
    },
  });

  const onSubmit = async (values: AddCallLogFormValues) => {
    createCallLog({
      ...values,
      durationSeconds: Number(values.durationSeconds),
    });
    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Call Log
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Add Call Log"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Record a call outcome for callback tracking and communication visibility.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="call-name">Contact</Label>
              <Input
                id="call-name"
                placeholder="Enter contact name"
                {...register('contactName', { required: 'Contact name is required' })}
              />
              {errors.contactName ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.contactName.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-phone">Phone</Label>
              <Input
                id="call-phone"
                placeholder="Enter phone number"
                {...register('phone', { required: 'Phone number is required' })}
              />
              {errors.phone ? (
                <p className="text-xs text-[var(--danger)]">{errors.phone.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-direction">Direction</Label>
              <Select id="call-direction" {...register('direction')}>
                {callDirections.map((direction) => (
                  <option
                    key={direction}
                    value={direction}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {formatCallDirection(direction)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-status">Status</Label>
              <Select id="call-status" {...register('status')}>
                {callStatuses.map((status) => (
                  <option
                    key={status}
                    value={status}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {formatCallStatus(status)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-duration">Duration (seconds)</Label>
              <Input
                id="call-duration"
                type="number"
                {...register('durationSeconds', {
                  required: 'Duration is required',
                  valueAsNumber: true,
                })}
              />
              {errors.durationSeconds ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.durationSeconds.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-assigned">Assigned staff</Label>
              <Input
                id="call-assigned"
                placeholder="e.g. Riya"
                {...register('assignedStaff', {
                  required: 'Assigned staff is required',
                })}
              />
              {errors.assignedStaff ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.assignedStaff.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-timestamp">Timestamp</Label>
              <Input
                id="call-timestamp"
                type="datetime-local"
                {...register('timestamp', { required: 'Timestamp is required' })}
              />
              {errors.timestamp ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.timestamp.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-source">Source</Label>
              <Select id="call-source" {...register('source')}>
                <option value="" className="bg-[var(--panel)] text-[var(--text)]">
                  No source
                </option>
                {callSources.map((source) => (
                  <option
                    key={source}
                    value={source}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {formatCommunicationChannel(source)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="call-notes">Notes</Label>
              <Textarea
                id="call-notes"
                placeholder="Optional call summary or callback notes"
                {...register('notes')}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Call Log
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddCallLogDialog;
