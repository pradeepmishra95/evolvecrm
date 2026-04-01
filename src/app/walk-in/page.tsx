'use client';

import { useState } from 'react';
import { Building2, PhoneCall, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function WalkInPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [programInterestedIn, setProgramInterestedIn] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch('/api/lead-intake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          phone,
          programInterestedIn,
          notes,
          followUpDate,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        lead?: { id?: string };
      };

      if (!response.ok) {
        setError(payload.error ?? 'Walk-in lead could not be saved.');
        return;
      }

      setMessage('Walk-in lead saved successfully.');
      setName('');
      setPhone('');
      setProgramInterestedIn('');
      setNotes('');
      setFollowUpDate('');
    } catch {
      setError('Walk-in lead could not be saved.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.12),transparent_28%),var(--bg)] px-4 py-10">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-[var(--border)] bg-[var(--panel)]">
          <CardHeader className="space-y-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(212,175,55,0.28)] bg-[rgba(212,175,55,0.12)] text-[var(--brand)]">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl">Walk-in Enquiry Kiosk</CardTitle>
              <p className="text-sm leading-6 text-[var(--muted)]">
                Front desk visitors can fill this form and the enquiry will be saved
                directly into the CRM walk-in listing.
              </p>
            </div>
          </CardHeader>

          <CardContent>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="walk-in-name">Full name</Label>
                <Input
                  id="walk-in-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter visitor name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="walk-in-phone">Phone number</Label>
                <Input
                  id="walk-in-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="walk-in-program">Program interested in</Label>
                <Input
                  id="walk-in-program"
                  value={programInterestedIn}
                  onChange={(event) => setProgramInterestedIn(event.target.value)}
                  placeholder="MMA, PT, Calisthenics..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="walk-in-follow-up">Preferred follow-up date</Label>
                <Input
                  id="walk-in-follow-up"
                  type="date"
                  value={followUpDate}
                  onChange={(event) => setFollowUpDate(event.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="walk-in-notes">Initial enquiry note</Label>
                <Textarea
                  id="walk-in-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Goal, package interest, preferred batch, or special note"
                />
              </div>

              {message ? (
                <div className="rounded-2xl border border-[rgba(34,197,94,0.25)] bg-[rgba(34,197,94,0.08)] px-4 py-3 text-sm text-[#86EFAC]">
                  {message}
                </div>
              ) : null}

              {error ? (
                <div className="rounded-2xl border border-[rgba(239,68,68,0.25)] bg-[rgba(239,68,68,0.08)] px-4 py-3 text-sm text-[#FCA5A5]">
                  {error}
                </div>
              ) : null}

              <Button type="submit" size="lg" isLoading={isSubmitting}>
                Save Enquiry
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {[
            {
              icon: <UserRound className="h-5 w-5" />,
              title: 'Simple Capture',
              description:
                'Only the fields front desk needs: name, phone, follow-up date, and notes.',
            },
            {
              icon: <PhoneCall className="h-5 w-5" />,
              title: 'Ready for Follow-up',
              description:
                'Every form lands as a CRM lead with source set to walk-in so no enquiry gets missed.',
            },
            {
              icon: <Building2 className="h-5 w-5" />,
              title: 'Front-desk Friendly',
              description:
                'This page can be opened on a tablet or kiosk for quick self-entry by visitors.',
            },
          ].map((item) => (
            <Card key={item.title} className="border-[var(--border)] bg-[var(--panel)]">
              <CardContent className="flex gap-4 p-5">
                <div className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[rgba(212,175,55,0.28)] bg-[rgba(212,175,55,0.12)] text-[var(--brand)]">
                  {item.icon}
                </div>
                <div>
                  <p className="font-medium text-[var(--text)]">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {item.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
