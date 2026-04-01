"use client";

import { useEffect, useState } from 'react';
import { LockKeyhole, LogIn, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import {
  DEFAULT_AUTH_ROUTE,
  LOGIN_ROUTE,
} from '@/features/auth/auth.constants';
import { authEnvironmentLabel } from '@/features/auth/services/auth-service';
import { isFirebaseConfigured } from '@/lib/firebase/config';
import { useAuthStore } from '@/store/use-auth-store';

export default function LoginPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);
  const initialize = useAuthStore((state) => state.initialize);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('admin@gymcrm.app');
  const [password, setPassword] = useState('password123');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (initialized && user) {
      router.replace(DEFAULT_AUTH_ROUTE);
    }
  }, [initialized, router, user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const didLogin = await login(email, password);
    if (!didLogin) {
      setErrorMessage('Enter any email and password to use the local team login.');
      return;
    }

    router.replace(DEFAULT_AUTH_ROUTE);
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.12),_transparent_32%),_var(--bg)] px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_440px]">
        <section className="hidden rounded-[32px] border border-[var(--border)] bg-[linear-gradient(135deg,rgba(17,24,39,0.96),rgba(10,15,28,0.92))] p-8 shadow-[var(--shadow-soft)] lg:block">
          <div className="flex h-full flex-col justify-between gap-10">
            <div className="space-y-5">
              <Badge variant="default" className="px-3 py-1">
                GymCRM Control Center
              </Badge>
              <div className="space-y-4">
                <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white">
                  Simple CRM access for your sales, front desk, and follow-up teams.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-[var(--muted)]">
                  This build is being moved fully off the old database layer. CRM data flows are
                  now aligned around Firebase-backed lead capture and a lightweight
                  local sign-in experience.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                ['Lead Capture', 'Instagram, Facebook, WhatsApp, calls, and walk-ins can feed a simpler lead pipeline.'],
                ['Route Protection', 'Dashboard modules are still guarded and redirect safely.'],
                ['Firebase Shift', 'Old backend-specific wiring is being removed from the CRM shell.'],
              ].map(([title, description]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-[var(--border)] bg-white/5 p-4"
                >
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Card className="border-white/10 bg-[rgba(11,18,32,0.96)]">
          <CardHeader className="space-y-4 p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <Badge variant={isFirebaseConfigured() ? 'info' : 'warning'}>
                {authEnvironmentLabel}
              </Badge>
              <Badge variant="neutral">{LOGIN_ROUTE}</Badge>
            </div>
            <div className="space-y-2">
              <CardTitle className="text-2xl">Sign in to GymCRM</CardTitle>
              <CardDescription className="text-sm leading-6">
                Use any team email and password to enter the dashboard. Local auth
                stays simple while Firebase handles CRM data storage.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6 pt-0 sm:p-8 sm:pt-0">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="pl-10"
                    placeholder="admin@gymcrm.app"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="pl-10"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              {errorMessage ? (
                <div className="rounded-2xl border border-[rgba(239,68,68,0.25)] bg-[rgba(239,68,68,0.08)] px-4 py-3 text-sm text-[#FCA5A5]">
                  {errorMessage}
                </div>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={loading}
                leftIcon={!loading ? <LogIn className="h-4 w-4" /> : undefined}
              >
                Continue to dashboard
              </Button>
            </form>

            <div className="rounded-2xl border border-[var(--border)] bg-white/5 p-4 text-sm text-[var(--muted)]">
              <p className="font-medium text-[var(--text)]">Environment note</p>
              <p className="mt-2 leading-6">
                Add <code>NEXT_PUBLIC_FIREBASE_PROJECT_ID</code>,
                <code> FIREBASE_PROJECT_ID</code>,
                <code> FIREBASE_CLIENT_EMAIL</code>, and
                <code> FIREBASE_PRIVATE_KEY</code> to enable Firebase-backed CRM
                storage.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
