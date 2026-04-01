'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Label } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { StarRatingInput } from '@/components/crm/feedback/star-rating-input';
import { useFeedbackStore } from '@/store/use-feedback-store';
import { feedbackSources, feedbackStatuses } from '@/types/feedback';
import type { FeedbackSource, FeedbackStatus } from '@/types/feedback';
import type { MemberProgram } from '@/types/member';
import { formatCommunicationChannel } from '@/lib/communication';
import { formatMemberProgram } from '@/lib/member';

interface AddFeedbackFormValues {
  name: string;
  personType: 'member' | 'trial';
  rating: number;
  comment: string;
  source: FeedbackSource;
  status: FeedbackStatus;
  submittedAt: string;
  program?: MemberProgram;
}

export function AddFeedbackDialog() {
  const [open, setOpen] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const createFeedback = useFeedbackStore((state) => state.createFeedback);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AddFeedbackFormValues>({
    defaultValues: {
      name: '',
      personType: 'member',
      rating: 5,
      comment: '',
      source: 'google',
      status: 'new',
      submittedAt: new Date().toISOString().slice(0, 10),
      program: 'mma',
    },
  });

  const handleClose = React.useCallback(() => {
    setOpen(false);
    setRating(5);
    reset();
  }, [reset]);

  const onSubmit = async (values: AddFeedbackFormValues) => {
    createFeedback({
      ...values,
      rating: Number(values.rating),
      program: values.program || undefined,
    });
    handleClose();
  };

  return (
    <>
      <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Add Feedback
      </Button>

      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!value) {
            handleClose();
            return;
          }

          setOpen(true);
        }}
        title="Add Feedback"
        className="max-w-3xl border-[var(--border)] bg-[var(--panel)] text-[var(--text)]"
      >
        <p className="mb-4 text-sm text-[var(--muted)]">
          Log a member or trial feedback item for service review and follow-up.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="feedback-name">Name</Label>
              <Input
                id="feedback-name"
                placeholder="Enter member or trial name"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name ? (
                <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback-type">Person type</Label>
              <Select id="feedback-type" {...register('personType')}>
                <option value="member" className="bg-[var(--panel)] text-[var(--text)]">
                  Member
                </option>
                <option value="trial" className="bg-[var(--panel)] text-[var(--text)]">
                  Trial
                </option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Rating</Label>
              <StarRatingInput
                value={rating}
                onChange={(value) => {
                  setRating(value);
                  setValue('rating', value);
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback-date">Date</Label>
              <Input
                id="feedback-date"
                type="date"
                {...register('submittedAt', { required: 'Date is required' })}
              />
              {errors.submittedAt ? (
                <p className="text-xs text-[var(--danger)]">
                  {errors.submittedAt.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback-source">Source</Label>
              <Select id="feedback-source" {...register('source')}>
                {feedbackSources.map((source) => (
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

            <div className="space-y-2">
              <Label htmlFor="feedback-status">Status</Label>
              <Select id="feedback-status" {...register('status')}>
                {feedbackStatuses.map((status) => (
                  <option
                    key={status}
                    value={status}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {status === 'follow-up'
                      ? 'Follow-up'
                      : status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback-program">Program</Label>
              <Select id="feedback-program" {...register('program')}>
                <option value="mma" className="bg-[var(--panel)] text-[var(--text)]">
                  {formatMemberProgram('mma')}
                </option>
                <option
                  value="calisthenics"
                  className="bg-[var(--panel)] text-[var(--text)]"
                >
                  {formatMemberProgram('calisthenics')}
                </option>
                <option value="pt" className="bg-[var(--panel)] text-[var(--text)]">
                  {formatMemberProgram('pt')}
                </option>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="feedback-comment">Comment</Label>
              <Textarea
                id="feedback-comment"
                placeholder="Add the feedback summary or exact comment"
                {...register('comment', { required: 'Comment is required' })}
              />
              {errors.comment ? (
                <p className="text-xs text-[var(--danger)]">{errors.comment.message}</p>
              ) : null}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save Feedback
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export default AddFeedbackDialog;
