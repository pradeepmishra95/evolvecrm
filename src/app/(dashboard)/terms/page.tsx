import { LegalPageHeader } from '@/components/crm/legal/legal-page-header';
import { LegalSummaryCard } from '@/components/crm/legal/legal-summary-card';
import { TermsContent } from '@/components/crm/legal/terms-content';

export default function TermsPage() {
  return (
    <section className="space-y-6">
      <LegalPageHeader
        title="Terms"
        subtitle="Review the operating terms for using GymCRM across sales, operations, finance, PT, staff administration, and customer communication."
        badge="Terms & Conditions"
      />

      <LegalSummaryCard
        eyebrow="Product Terms"
        title="Operational software terms for day-to-day gym workflows"
        description="These terms frame how the CRM should be used by admins and staff, especially where account access, payments, renewals, cancellations, and outreach workflows are involved."
        highlights={[
          'Clear expectations for workspace owners and staff',
          'Guidance around payments, renewals, and cancellations',
          'Communication consent responsibilities remain with your gym',
          'Card-based legal layout that matches the product design',
        ]}
        badgeLabel="Readable legal shell"
      />

      <TermsContent />
    </section>
  );
}
