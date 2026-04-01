import { ContactFaq } from '@/components/crm/legal/contact-faq';
import { ContactMethodsGrid } from '@/components/crm/legal/contact-methods-grid';
import { ContactSummaryCards } from '@/components/crm/legal/contact-summary-cards';
import { ContactSupportForm } from '@/components/crm/legal/contact-support-form';
import { LegalPageHeader } from '@/components/crm/legal/legal-page-header';
import { LegalSummaryCard } from '@/components/crm/legal/legal-summary-card';

export default function ContactPage() {
  return (
    <section className="space-y-6">
      <LegalPageHeader
        title="Contact"
        subtitle="Get help with onboarding, product usage, billing clarifications, and operational questions without leaving the CRM shell."
        badge="Support"
      />

      <LegalSummaryCard
        eyebrow="Support Center"
        title="Reach the GymCRM team through the right channel"
        description="This page centralizes product support details so admins, sales teams, reception staff, and coaches always know where to go for help."
        highlights={[
          'Business-hours support for live CRM questions',
          'Fastest responses on WhatsApp and phone',
          'Email support for detailed requests and follow-up',
          'Local form UI ready for ticket integration later',
        ]}
        badgeLabel="Premium support shell"
      />

      <ContactSummaryCards />
      <ContactMethodsGrid />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <ContactSupportForm />
        <ContactFaq />
      </div>
    </section>
  );
}
