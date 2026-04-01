'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFeedbackStore } from '@/store/use-feedback-store';

export function FeedbackRatingOverview() {
  const feedback = useFeedbackStore((state) => state.feedback);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rating Overview</CardTitle>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Distribution of feedback sentiment across member and trial responses.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {[5, 4, 3, 2, 1].map((rating) => {
          const count = feedback.filter((item) => item.rating === rating).length;
          const width = feedback.length === 0 ? 0 : (count / feedback.length) * 100;

          return (
            <div key={rating} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">{rating} Star</p>
                <p className="text-sm text-[var(--muted)]">{count} responses</p>
              </div>
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[var(--primary)]"
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default FeedbackRatingOverview;
