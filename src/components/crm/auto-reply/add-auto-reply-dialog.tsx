'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAutoReplyStore } from '@/store/use-auto-reply-store';
import { autoReplyChannels } from '@/types/auto-reply';
import type { AutoReplyChannel } from '@/types/auto-reply';
import { formatCommunicationChannel } from '@/lib/communication';

interface AddAutoReplyFormValues {
  title: string;
  description: string;
  channel: AutoReplyChannel;
  trigger: string;
  sampleMessage: string;
}

export function AddAutoReplyDialog() {
  const [open, setOpen] = React.useState(false);
  const createRule = useAutoReplyStore((state) => state.createRule);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddAutoReplyFormValues>({
    defaultValues: {
      title: '',
      description: '',
      channel: 'whatsapp',
      trigger: '',
      sampleMessage: '',
    },
  });

  const onSubmit = async (values: AddAutoReplyFormValues) => {
    createRule(values);
    reset();
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        New Rule
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => setOpen(Boolean(value))}
        title="Create Auto Reply Rule"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Add a local automation template for a messaging or staff alert scenario.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="reply-title">Rule title</Label>
              <Input
                id="reply-title"
                placeholder="e.g. Missed Call Callback"
                {...register('title', { required: 'Title is required' })}
              />
              {errors.title ? (
                <p className="text-xs text-[var(--danger)]">{errors.title.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reply-channel">Channel</Label>
              <Select id="reply-channel" {...register('channel')}>
                {autoReplyChannels.map((channel) => (
                  <option
                    key={channel}
                    value={channel}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {formatCommunicationChannel(channel)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="reply-description">Description</Label>
              <Input
                id="reply-description"
                placeholder="Explain when and why this rule should run"
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="reply-trigger">Trigger</Label>
              <Input
                id="reply-trigger"
                placeholder="e.g. New Instagram DM"
                {...register('trigger', { required: 'Trigger is required' })}
              />
              {errors.trigger ? (
                <p className="text-xs text-[var(--danger)]">{errors.trigger.message}</p>
              ) : null}
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="reply-message">Sample message</Label>
              <Textarea
                id="reply-message"
                placeholder="Add the template that should be sent or shown"
                {...register('sampleMessage', {
                  required: 'Sample message is required',
                })}
              />
              {errors.sampleMessage ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.sampleMessage.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Rule
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddAutoReplyDialog;
