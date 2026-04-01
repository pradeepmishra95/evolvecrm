import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  AUTH_COOKIE_NAME,
  DEFAULT_AUTH_ROUTE,
} from '@/features/auth/auth.constants';

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();

  if (cookieStore.get(AUTH_COOKIE_NAME)?.value) {
    redirect(DEFAULT_AUTH_ROUTE);
  }

  return children;
}
