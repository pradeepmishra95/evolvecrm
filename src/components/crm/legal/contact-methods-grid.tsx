import { Clock3, Mail, MessageCircle, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const contactMethods = [
  {
    title: 'Email Support',
    value: 'support@gymcrm.com',
    description: 'For billing, onboarding, product questions, and account-level requests.',
    badge: 'Priority for admins',
    icon: Mail,
  },
  {
    title: 'Phone Support',
    value: '+91 98765 00000',
    description: 'Best for urgent operational blockers during active working hours.',
    badge: 'Mon-Sat',
    icon: Phone,
  },
  {
    title: 'WhatsApp Support',
    value: '+91 98765 11111',
    description: 'Quick help for lead flow, front-desk usage, and routine CRM navigation.',
    badge: 'Fastest channel',
    icon: MessageCircle,
  },
  {
    title: 'Business Hours',
    value: '10:00 AM to 7:00 PM IST',
    description: 'Weekend response times may be slightly longer during peak admissions periods.',
    badge: 'India timezone',
    icon: Clock3,
  },
];

export function ContactMethodsGrid() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Contact Methods</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Reach the GymCRM team through the channel that best fits your request.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {contactMethods.map((method) => {
          const Icon = method.icon;

          return (
            <Card key={method.title}>
              <CardHeader className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(212,175,55,0.22)] bg-[rgba(212,175,55,0.08)]">
                    <Icon className="h-5 w-5 text-[var(--primary)]" />
                  </div>
                  <Badge variant="neutral">{method.badge}</Badge>
                </div>
                <div>
                  <CardTitle>{method.title}</CardTitle>
                  <p className="mt-2 text-sm font-medium text-[var(--text)]">
                    {method.value}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <p className="text-sm leading-6 text-[var(--muted)]">
                  {method.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export default ContactMethodsGrid;
