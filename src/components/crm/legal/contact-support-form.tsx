'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface ContactFormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const initialState: ContactFormState = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactSupportForm() {
  const [form, setForm] = React.useState<ContactFormState>(initialState);
  const [submitted, setSubmitted] = React.useState(false);

  const handleChange =
    (field: keyof ContactFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSubmitted(false);
      setForm((current) => ({ ...current, [field]: event.target.value }));
    };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setForm(initialState);
  };

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Contact Support</CardTitle>
          <Badge variant="neutral">No live submission yet</Badge>
        </div>
        <p className="text-sm text-[var(--muted)]">
          Use this form to draft your request. In the live version, this will create a support ticket.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {submitted ? (
          <div className="rounded-2xl border border-[rgba(34,197,94,0.25)] bg-[rgba(34,197,94,0.08)] p-4 text-sm text-[var(--success)]">
            Your support request was captured locally. Backend submission will be connected in a later phase.
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Name</Label>
              <Input
                id="contact-name"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="Enter your work email"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-subject">Subject</Label>
            <Input
              id="contact-subject"
              value={form.subject}
              onChange={handleChange('subject')}
              placeholder="Describe the issue or request"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea
              id="contact-message"
              value={form.message}
              onChange={handleChange('message')}
              placeholder="Share the issue, expected result, and any useful context"
              required
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-[var(--muted)]">
              Recommended for bug reports, setup questions, and escalation notes.
            </p>
            <Button type="submit">Send Request</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default ContactSupportForm;
