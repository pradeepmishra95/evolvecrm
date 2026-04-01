import { LegalSectionCard } from '@/components/crm/legal/legal-section-card';

const privacySections = [
  {
    title: 'Data We Collect',
    description:
      'GymCRM may store account details, lead inquiry records, member profiles, plan selections, PT allocations, and communication activity needed to operate your workspace.',
    points: [
      'Account and workspace data may include admin names, business email addresses, phone numbers, and staff access roles.',
      'Operational records can include leads, members, trial activity, payments, renewals, PT session usage, attendance events, and service feedback.',
    ],
  },
  {
    title: 'How We Use Data',
    description:
      'The platform uses workspace data to support day-to-day CRM operations and improve product workflows.',
    points: [
      'We use stored records to power dashboards, lead pipelines, member operations, finance visibility, PT scheduling, notifications, and audit trails.',
      'Product usage patterns may also be reviewed to improve reliability, usability, reporting clarity, and support quality.',
    ],
  },
  {
    title: 'Retention',
    description:
      'CRM records are typically retained for as long as your workspace remains active and for a reasonable follow-up period needed for compliance, dispute handling, or restoration.',
    points: [
      'Operational records may remain visible in historical reporting, activity logs, and renewal contexts even after day-to-day actions are complete.',
    ],
  },
  {
    title: 'Sharing',
    description:
      'We do not position GymCRM as a data marketplace. Access is limited to your workspace team and service providers needed to keep the product available.',
    points: [
      'We may share limited data with infrastructure, communication, analytics, or support providers only where that is required to run the product safely and reliably.',
    ],
  },
  {
    title: 'Security',
    description:
      'Reasonable administrative and technical controls are applied to protect CRM data from unauthorized access, misuse, or accidental loss.',
    points: [
      'Workspace access should be limited to approved staff roles. You remain responsible for internal credential hygiene and access reviews.',
    ],
  },
  {
    title: 'User Rights',
    description:
      'Workspace owners may request access, correction, export, or deletion support for account-level records where applicable.',
    points: [
      'Some records may need to remain stored for finance, audit, abuse-prevention, or contractual continuity reasons even after a deletion request.',
    ],
  },
];

export function PrivacyPolicyContent() {
  return (
    <div className="space-y-4">
      {privacySections.map((section) => (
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

export default PrivacyPolicyContent;
