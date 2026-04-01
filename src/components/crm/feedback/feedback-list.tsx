'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { StarRatingInput } from '@/components/crm/feedback/star-rating-input';
import { getFilteredFeedback } from '@/features/feedback/utils/get-filtered-feedback';
import {
  formatCommunicationChannel,
  formatFeedbackStatus,
  getCommunicationChannelBadgeVariant,
  getFeedbackRatingBadgeVariant,
  getFeedbackStatusBadgeVariant,
} from '@/lib/communication';
import { formatDateLabel } from '@/lib/date';
import { formatMemberProgram } from '@/lib/member';
import { useFeedbackStore } from '@/store/use-feedback-store';

export function FeedbackList() {
  const feedback = useFeedbackStore((state) => state.feedback);
  const search = useFeedbackStore((state) => state.search);
  const ratingFilter = useFeedbackStore((state) => state.ratingFilter);
  const sourceFilter = useFeedbackStore((state) => state.sourceFilter);
  const statusFilter = useFeedbackStore((state) => state.statusFilter);

  const filteredFeedback = getFilteredFeedback({
    feedback,
    search,
    ratingFilter,
    sourceFilter,
    statusFilter,
  });

  return (
    <div className="space-y-4">
      {filteredFeedback.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[var(--muted)]">
            No feedback entries match the current filters.
          </CardContent>
        </Card>
      ) : (
        filteredFeedback.map((item) => (
          <Card key={item.id}>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.personType === 'member' ? 'success' : 'info'}>
                      {item.personType === 'member' ? 'Member' : 'Trial'}
                    </Badge>
                    <Badge variant={getCommunicationChannelBadgeVariant(item.source)}>
                      {formatCommunicationChannel(item.source)}
                    </Badge>
                    <Badge variant={getFeedbackStatusBadgeVariant(item.status)}>
                      {formatFeedbackStatus(item.status)}
                    </Badge>
                    <Badge variant={getFeedbackRatingBadgeVariant(item.rating)}>
                      {item.rating.toFixed(1)} / 5
                    </Badge>
                    {item.program ? (
                      <Badge variant="neutral">{formatMemberProgram(item.program)}</Badge>
                    ) : null}
                  </div>

                  <h3 className="mt-3 text-base font-semibold">{item.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.comment}</p>
                </div>

                <div className="space-y-2 xl:text-right">
                  <StarRatingInput value={item.rating} />
                  <p className="text-sm text-[var(--muted)]">
                    {formatDateLabel(item.submittedAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

export default FeedbackList;
