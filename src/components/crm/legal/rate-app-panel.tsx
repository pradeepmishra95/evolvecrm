'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import { RatingStars } from '@/components/crm/legal/rating-stars';

const categories = ['UI', 'Speed', 'Features', 'Ease of Use', 'Support'] as const;

export function RateAppPanel() {
  const [rating, setRating] = React.useState(5);
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([
    'UI',
    'Features',
  ]);
  const [feedback, setFeedback] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

  const toggleCategory = (category: string) => {
    setSubmitted(false);
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category]
    );
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Rate This App</CardTitle>
          <Badge variant="neutral">Local feedback demo</Badge>
        </div>
        <p className="text-sm leading-6 text-[var(--muted)]">
          Share how GymCRM feels in day-to-day operations. This response stays local in this phase.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {submitted ? (
          <div className="rounded-2xl border border-[rgba(34,197,94,0.25)] bg-[rgba(34,197,94,0.08)] p-4 text-sm text-[var(--success)]">
            Thanks for rating GymCRM. Your response was recorded locally and will inform future polish work.
          </div>
        ) : null}

        <div className="rounded-2xl border border-[var(--border)] bg-white/[0.03] p-5">
          <p className="text-sm font-medium">Overall Rating</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <RatingStars value={rating} onChange={setRating} />
            <p className="text-sm text-[var(--muted)]">{rating.toFixed(1)} / 5</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium">What should we focus on?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = selectedCategories.includes(category);

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className={cn(
                    'rounded-full border px-3 py-2 text-sm transition',
                    active
                      ? 'border-[rgba(212,175,55,0.35)] bg-[rgba(212,175,55,0.12)] text-[var(--primary)]'
                      : 'border-[var(--border)] bg-white/[0.03] text-[var(--text)] hover:bg-white/[0.06]'
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Additional Feedback</p>
          <Textarea
            value={feedback}
            onChange={(event) => {
              setSubmitted(false);
              setFeedback(event.target.value);
            }}
            placeholder="Tell us what feels great and what should improve next."
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)]">
            Helpful for product polish across dashboard, operations, and support flows.
          </p>
          <Button onClick={handleSubmit}>Submit Rating</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default RateAppPanel;
