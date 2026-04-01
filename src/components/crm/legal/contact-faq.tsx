import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const faqItems = [
  {
    question: 'What kinds of requests should go to support?',
    answer:
      'Use support for CRM onboarding, dashboard behavior, membership workflows, billing clarifications, and staff access issues.',
  },
  {
    question: 'How quickly will urgent gym operations questions be answered?',
    answer:
      'WhatsApp and phone are the fastest options during working hours, especially for admission desk, trial, payment, and renewal blockers.',
  },
  {
    question: 'Can we request product improvements?',
    answer:
      'Yes. Product feedback is welcome and helps guide roadmap work across dashboard, lead flow, finance, PT, and communication modules.',
  },
];

export function ContactFaq() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Help & FAQ</CardTitle>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Quick guidance before you raise a request with the product team.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {faqItems.map((item) => (
          <div
            key={item.question}
            className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4"
          >
            <p className="text-sm font-medium">{item.question}</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{item.answer}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default ContactFaq;
