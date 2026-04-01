import { LegalPageHeader } from '@/components/crm/legal/legal-page-header';
import { LegalSummaryCard } from '@/components/crm/legal/legal-summary-card';
import { PrivacyPolicyContent } from '@/components/crm/legal/privacy-policy-content';

export default function PrivacyPage() {
  return (
    <section className="space-y-6">
      <LegalPageHeader
        title="Privacy"
        subtitle="Understand how GymCRM handles workspace data, operational records, and privacy-related account requests."
        badge="Policy"
      />

      <LegalSummaryCard
        eyebrow="Privacy Policy"
        title="Built for operational clarity and responsible data handling"
        description="GymCRM is designed for gym operations, which means privacy expectations must cover leads, members, payments, PT usage, staff access, and communication activity in a practical way."
        highlights={[
          'CRM-specific language for leads, members, and renewals',
          'Readable policy blocks inside the dashboard shell',
          'Security and access principles for staff-heavy workflows',
          'Clear explanation of usage, retention, and rights',
        ]}
        badgeLabel="Updated for current product scope"
      />

      <PrivacyPolicyContent />
    </section>
  );
}
