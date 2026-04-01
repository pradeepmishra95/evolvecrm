"use client";

import { useState } from 'react';
import { Bell, LogOut, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LOGIN_ROUTE } from '@/features/auth/auth.constants';
import { useAuthStore } from '@/store/use-auth-store';

export function Topbar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const initials =
    user?.name
      .split(' ')
      .map((part) => part.trim()[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'AU';

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    setIsLoggingOut(false);
    router.replace(LOGIN_ROUTE);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[rgba(11,18,32,0.85)] backdrop-blur">
      <div className="flex flex-col gap-4 px-4 py-4 md:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">Welcome back</p>
          <h2 className="text-lg font-semibold">CRM Dashboard</h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-[240px] flex-1 sm:w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <Input placeholder="Search members, leads..." className="pl-9" />
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-white/5 transition hover:bg-white/10"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-white/5 px-3 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary)] font-semibold text-black">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {user?.name ?? 'Admin User'}
              </p>
              <p className="text-xs capitalize text-[var(--muted)]">
                {user?.role ?? 'administrator'}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              isLoading={isLoggingOut}
              leftIcon={
                !isLoggingOut ? <LogOut className="h-4 w-4" /> : undefined
              }
              className="shrink-0"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
