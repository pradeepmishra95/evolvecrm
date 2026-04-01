'use client';

import { AddFeedbackDialog } from '@/components/crm/feedback/add-feedback-dialog';

export function FeedbackPageHeader() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Feedback</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Capture member and trial sentiment, ratings, and service improvement notes.
        </p>
      </div>

      <AddFeedbackDialog />
    </div>
  );
}

export default FeedbackPageHeader;
