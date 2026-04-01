"use client";

import { useEffect } from 'react';
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { LOGIN_ROUTE } from '@/features/auth/auth.constants';
import { useAuthStore } from '@/store/use-auth-store';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (initialized && !loading && !user) {
      router.replace(LOGIN_ROUTE);
    }
  }, [initialized, loading, router, user]);

  if (!initialized || (loading && !user)) {
    return (
      <div className="flex min-h-[calc(100vh-96px)] items-center justify-center px-4 py-10">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border)] bg-white/5">
              <LoaderCircle className="h-6 w-6 animate-spin text-[var(--primary)]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">Checking your session</h2>
              <p className="text-sm text-[var(--muted)]">
                We&apos;re preparing your CRM workspace.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}

export default AuthGuard;
