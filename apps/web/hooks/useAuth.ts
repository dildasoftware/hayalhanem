import { useState, useEffect } from 'react';
import { clearDrafts } from '../lib/draft';
import { turnOffPush } from '../lib/push';
import { supabase } from '../lib/supabase';
import type {
  AuthChangeEvent,
  User as SupabaseUser,
  Session,
} from '@supabase/supabase-js';

export interface AuthState {
  user: SupabaseUser | null;
  session: Session | null;
  loading: boolean;
}

/**
 * Custom hook for managing Supabase authentication state
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
  });

  useEffect(() => {
    // Get initial session
    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        setState({
          user: session?.user ?? null,
          session,
          loading: false,
        });
      } catch (error) {
        console.error('Error getting session:', error);
        setState((prev) => ({ ...prev, loading: false }));
      }
    };

    initSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
        setState({
          user: session?.user ?? null,
          session,
          loading: false,
        });
      },
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      clearDrafts();
      await turnOffPush().catch(() => undefined);
      // 'local': yalnızca bu cihazdaki oturum
      await supabase.auth.signOut({ scope: 'local' });
      window.location.href = '/';
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return { ...state, signOut };
}
