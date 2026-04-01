import {
  AUTH_COOKIE_MAX_AGE,
  AUTH_COOKIE_NAME,
  AUTH_STORAGE_KEY,
} from '@/features/auth/auth.constants';
import { isFirebaseConfigured } from '@/lib/firebase/config';
import type { StaffRole } from '@/types/settings';

export type AuthMode = 'mock';
export type AuthChangeEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'INITIAL_SESSION';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
}

export interface AuthSession {
  accessToken: string | null;
  provider: AuthMode;
  user: AuthUser;
}

export interface AuthServiceResult<TData> {
  data: TData;
  error: string | null;
  mode: AuthMode;
}

interface StoredMockSession {
  accessToken: string;
  provider: 'mock';
  user: AuthUser;
}

const formatNameFromIdentifier = (value: string) =>
  value
    .split(/[._-]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ''}${part.slice(1)}`)
    .join(' ');

const deriveRoleFromEmail = (email: string): StaffRole => {
  const normalizedEmail = email.toLowerCase();

  if (normalizedEmail.includes('sales')) return 'sales';
  if (normalizedEmail.includes('coach') || normalizedEmail.includes('trainer')) {
    return 'coach';
  }
  if (
    normalizedEmail.includes('frontdesk') ||
    normalizedEmail.includes('reception')
  ) {
    return 'reception';
  }

  return 'admin';
};

const createAuthUser = (id: string, email: string): AuthUser => ({
  id,
  email,
  name:
    formatNameFromIdentifier(
      email.split('@')[0]?.replace(/[^a-zA-Z0-9._-]/g, '.') || 'crm-user'
    ) || 'CRM User',
  role: deriveRoleFromEmail(email),
});

const readMockSession = (): AuthSession | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawValue) as StoredMockSession;

    return {
      accessToken: parsed.accessToken,
      provider: 'mock',
      user: parsed.user,
    };
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
};

const writeMockSession = (session: AuthSession | null) => {
  if (typeof window === 'undefined') {
    return;
  }

  if (!session) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  const nextSession: StoredMockSession = {
    accessToken: session.accessToken ?? `mock-token-${session.user.id}`,
    provider: 'mock',
    user: session.user,
  };

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
};

const syncAuthCookie = (hasSession: boolean) => {
  if (typeof document === 'undefined') {
    return;
  }

  if (!hasSession) {
    document.cookie = `${AUTH_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
    return;
  }

  document.cookie = `${AUTH_COOKIE_NAME}=active; Max-Age=${AUTH_COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
};

const createMockSession = (email: string): AuthSession => {
  const user = createAuthUser(`mock-${email.toLowerCase()}`, email);

  return {
    accessToken: `mock-token-${user.id}`,
    provider: 'mock',
    user,
  };
};

export const isFirebaseAuthEnabled = () => false;

export async function loginWithPassword(
  email: string,
  password: string
): Promise<AuthServiceResult<AuthSession | null>> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail || !password.trim()) {
    return {
      data: null,
      error: 'Enter both email and password to continue.',
      mode: 'mock',
    };
  }

  const mockSession = createMockSession(normalizedEmail);
  writeMockSession(mockSession);
  syncAuthCookie(true);

  return {
    data: mockSession,
    error: null,
    mode: 'mock',
  };
}

export async function logout(): Promise<AuthServiceResult<null>> {
  writeMockSession(null);
  syncAuthCookie(false);

  return {
    data: null,
    error: null,
    mode: 'mock',
  };
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  const session = readMockSession();
  syncAuthCookie(Boolean(session));
  return session;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const session = await getCurrentSession();
  return session?.user ?? null;
}

export function subscribeToAuthChanges(
  callback: (session: AuthSession | null, event: AuthChangeEvent) => void
): (() => void) | null {
  if (typeof window === 'undefined') {
    return null;
  }

  callback(readMockSession(), 'INITIAL_SESSION');
  return null;
}

export const authService = {
  getCurrentSession,
  getCurrentUser,
  loginWithPassword,
  logout,
  subscribeToAuthChanges,
};

export const authEnvironmentLabel = isFirebaseConfigured()
  ? 'Firebase backend configured'
  : 'Local mock auth active';
