import { create } from 'zustand';
import { toast } from 'sonner';
import {
  authService,
  isFirebaseAuthEnabled,
  type AuthMode,
  type AuthSession,
  type AuthUser,
} from '@/features/auth/services/auth-service';

interface AuthState {
  user: AuthUser | null;
  session: AuthSession | null;
  loading: boolean;
  initialized: boolean;
  mode: AuthMode;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

let authSubscriptionCleanup: (() => void) | null = null;

const getCurrentMode = (): AuthMode => 'mock';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  loading: false,
  initialized: false,
  mode: getCurrentMode(),

  async initialize() {
    if (isFirebaseAuthEnabled() && !authSubscriptionCleanup) {
      authSubscriptionCleanup = authService.subscribeToAuthChanges((session) => {
        set({
          session,
          user: session?.user ?? null,
          loading: false,
          initialized: true,
          mode: getCurrentMode(),
        });
      });
    }

    if (get().initialized) {
      return;
    }

    set({ loading: true, mode: getCurrentMode() });

    const session = await authService.getCurrentSession();

    set({
      session,
      user: session?.user ?? null,
      loading: false,
      initialized: true,
      mode: getCurrentMode(),
    });
  },

  async login(email, password) {
    set({ loading: true, mode: getCurrentMode() });

    const result = await authService.loginWithPassword(email, password);

    if (result.error || !result.data) {
      set({
        loading: false,
        initialized: true,
        mode: result.mode,
      });
      toast.error(result.error ?? 'Unable to sign in.');
      return false;
    }

    set({
      user: result.data.user,
      session: result.data,
      loading: false,
      initialized: true,
      mode: result.mode,
    });

    toast.success('Signed in with local mock auth');

    return true;
  },

  async logout() {
    set({ loading: true });

    const result = await authService.logout();

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Logged out');
    }

    set({
      user: null,
      session: null,
      loading: false,
      initialized: true,
      mode: getCurrentMode(),
    });
  },

  async refreshSession() {
    set({ loading: true, mode: getCurrentMode() });

    const session = await authService.getCurrentSession();

    set({
      session,
      user: session?.user ?? null,
      loading: false,
      initialized: true,
      mode: getCurrentMode(),
    });
  },
}));
