import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  AUTH_COOKIE_NAME,
  DEFAULT_AUTH_ROUTE,
  LOGIN_ROUTE,
} from '@/features/auth/auth.constants';

export default async function HomePage() {
  const cookieStore = await cookies();

  redirect(
    cookieStore.get(AUTH_COOKIE_NAME)?.value
      ? DEFAULT_AUTH_ROUTE
      : LOGIN_ROUTE
  );
}
