'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useFeedbackStore } from '@/store/use-feedback-store';

export function FeedbackStats() {
  const feedback = useFeedbackStore((state) => state.feedback);

  const averageRating =
    feedback.reduce((sum, item) => sum + item.rating, 0) / Math.max(feedback.length, 1);
  const followUps = feedback.filter((item) => item.status === 'follow-up').length;
  const positive = feedback.filter((item) => item.rating >= 4).length;
  const trialFeedback = feedback.filter((item) => item.personType === 'trial').length;

  const items = [
    { label: 'Responses', value: feedback.length.toLocaleString('en-IN') },
    { label: 'Average Rating', value: averageRating.toFixed(1) },
    { label: 'Follow-up Needed', value: followUps.toLocaleString('en-IN') },
    { label: 'Positive Feedback', value: positive.toLocaleString('en-IN') },
    { label: 'Trial Responses', value: trialFeedback.toLocaleString('en-IN') },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default FeedbackStats;
