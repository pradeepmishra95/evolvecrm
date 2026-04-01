import { Card, CardContent } from '@/components/ui/card';

const summaryItems = [
  { label: 'First Response SLA', value: '< 2 business hours' },
  { label: 'Escalation Coverage', value: 'Sales, Ops, Finance, PT' },
  { label: 'Preferred Support Channel', value: 'WhatsApp + Email' },
  { label: 'Implementation Help', value: 'Available during onboarding' },
];

export function ContactSummaryCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {summaryItems.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-lg font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default ContactSummaryCards;
