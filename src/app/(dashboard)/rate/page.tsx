import { LegalPageHeader } from '@/components/crm/legal/legal-page-header';
import { LegalSummaryCard } from '@/components/crm/legal/legal-summary-card';
import { RateAppPanel } from '@/components/crm/legal/rate-app-panel';
import { RateHighlightsCard } from '@/components/crm/legal/rate-highlights-card';

export default function RatePage() {
  return (
    <section className="space-y-6">
      <LegalPageHeader
        title="Rate This App"
        subtitle="Share structured product feedback on the GymCRM experience directly from inside the dashboard."
        badge="Product Feedback"
      />

      <LegalSummaryCard
        eyebrow="Product Rating"
        title="Help shape the next round of polish"
        description="Use this page to capture fast sentiment on usability, speed, features, ease of use, and support quality without leaving the CRM product shell."
        highlights={[
          'Quick star-based product rating UI',
          'Category chips for targeted feedback themes',
          'Local success state with no backend wiring yet',
          'Designed to feel product-facing, not placeholder-like',
        ]}
        badgeLabel="Static + local interaction"
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <RateAppPanel />
        <RateHighlightsCard />
      </div>
    </section>
  );
}
