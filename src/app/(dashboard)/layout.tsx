import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/crm/layout/sidebar';
import { Topbar } from '@/components/crm/layout/topbar';
import { AuthGuard } from '@/features/auth/components/auth-guard';
import { AUTH_COOKIE_NAME, LOGIN_ROUTE } from '@/features/auth/auth.constants';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();

  if (!cookieStore.get(AUTH_COOKIE_NAME)?.value) {
    redirect(LOGIN_ROUTE);
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Sidebar />
        <div className="min-w-0">
          <Topbar />
          <main className="p-4 md:p-6">
            <AuthGuard>{children}</AuthGuard>
          </main>
        </div>
      </div>
    </div>
  );
}
