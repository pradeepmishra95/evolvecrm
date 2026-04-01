import { FeedbackFilters } from '@/components/crm/feedback/feedback-filters';
import { FeedbackList } from '@/components/crm/feedback/feedback-list';
import { FeedbackPageHeader } from '@/components/crm/feedback/feedback-page-header';
import { FeedbackRatingOverview } from '@/components/crm/feedback/feedback-rating-overview';
import { FeedbackStats } from '@/components/crm/feedback/feedback-stats';

export default function FeedbackPage() {
  return (
    <section className="space-y-6">
      <FeedbackPageHeader />
      <FeedbackStats />
      <FeedbackFilters />
      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <FeedbackRatingOverview />
        <FeedbackList />
      </div>
    </section>
  );
}
