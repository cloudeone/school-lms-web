'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api-client';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { Role, UserProfile } from '@/types/lms';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  refreshProfile: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function getHomePathForRole(role: Role): string {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'TEACHER') return '/teacher/dashboard';
  return '/student/dashboard';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<UserProfile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const router = useRouter();

  const refreshProfile = React.useCallback(async (): Promise<UserProfile | null> => {
    try {
      setError(null);
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setUser(null);
        return null;
      }
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setUser(null);
        return null;
      }
      const profile = await apiRequest<UserProfile>('/api/v1/auth/me', {
        token: data.session.access_token,
      });
      setUser(profile);
      return profile;
    } catch (err) {
      setUser(null);
      setError(err instanceof Error ? err.message : 'Gagal memuat profil pengguna');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshProfile();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setLoading(false);
      } else {
        void refreshProfile();
      }
    });
    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [refreshProfile]);

  const signOut = React.useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    router.push('/');
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, loading, error, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipanggil di dalam AuthProvider');
  }
  return ctx;
}
