import { LegalSectionCard } from '@/components/crm/legal/legal-section-card';

const termsSections = [
  {
    title: 'Account Usage',
    description:
      'GymCRM is intended for internal gym operations, including lead management, member administration, finance oversight, PT workflows, and team coordination.',
    points: [
      'You must keep login access limited to authorized staff and ensure role assignments reflect actual job responsibilities.',
    ],
  },
  {
    title: 'Payments',
    description:
      'Workspace owners are responsible for accurately recording collections, dues, refunds, and payment methods when using the finance modules.',
    points: [
      'The CRM does not replace your duty to verify payment amounts, receipt practices, or tax obligations applicable to your business.',
    ],
  },
  {
    title: 'Renewals',
    description:
      'Renewal reminders, due status, and retention workflows are operational aids only and should be reviewed by your team before taking action.',
    points: [
      'Missed or delayed follow-up actions remain the responsibility of your staff, even when reminder tooling is available in the product.',
    ],
  },
  {
    title: 'Cancellations',
    description:
      'Plan freezes, expiries, cancellations, and refund decisions must follow your own business rules unless a written service agreement states otherwise.',
    points: [
      'GymCRM is not responsible for disputes arising from policies that are set and communicated by your organization.',
    ],
  },
  {
    title: 'Communication Consent',
    description:
      'You are responsible for ensuring you have appropriate consent to contact leads and members using phone, WhatsApp, Instagram, email, or other outreach channels.',
    points: [
      'Automation, notifications, and follow-up tools should only be used in compliance with applicable marketing, privacy, and consent requirements.',
    ],
  },
  {
    title: 'Staff and Admin Usage',
    description:
      'Admins should regularly review staff access, maintain secure credentials, and monitor operational logs for unusual or unauthorized actions.',
    points: [
      'You remain responsible for how staff use exported data, internal notes, or customer communications generated through your workspace.',
    ],
  },
  {
    title: 'Limitation of Liability',
    description:
      'GymCRM is provided as a business software platform and is not liable for indirect losses, operational delays, or revenue impact caused by incorrect data entry, internal misuse, or third-party service failures.',
    points: [
      'To the extent permitted by law, our aggregate liability is limited to the fees paid for the relevant service period giving rise to the claim.',
    ],
  },
];

export function TermsContent() {
  return (
    <div className="space-y-4">
      {termsSections.map((section) => (
        <LegalSectionCard
          key={section.title}
          title={section.title}
          description={section.description}
          points={section.points}
        />
      ))}
    </div>
  );
}

export default TermsContent;
