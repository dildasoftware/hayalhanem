/**
 * @module lib/supabase
 * Browser taraflı Supabase istemcisi.
 *
 * Düzeltme: isDemoMode artık ortam değişkenine göre belirleniyor.
 * Production'da gerçek Supabase bağlantısı kullanılır.
 */

import { createBrowserClient } from '@supabase/ssr';

/**
 * Demo modu aktif mi?
 * NEXT_PUBLIC_SUPABASE_URL tanımlı ve placeholder içermiyorsa gerçek mod.
 */
export const isDemoMode =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') ||
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder');

/**
 * Browser taraflı Supabase istemcisi oluşturur.
 * Demo modunda sahte bir istemci döner (geliştirme/test için).
 */
export function getSupabaseClient() {
  if (isDemoMode) {
    if (process.env.NODE_ENV !== 'production') {
      console.log('🟡 Running in DEMO MODE (Supabase mocked)');
    }
    return createDemoClient();
  }

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

/**
 * Demo/geliştirme modu için sahte Supabase istemcisi.
 * Gerçek ağ çağrısı yapmaz — UI geliştirmesi için.
 */
function createDemoClient() {
  const demoSession = {
    access_token: 'demo_token_123',
    refresh_token: 'demo_refresh_123',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: 'demo-user-id',
      email: 'demo@example.com',
      user_metadata: { name: 'Demo Kullanıcı' },
      app_metadata: {},
    },
  };

  return {
    auth: {
      getSession: async () => ({
        data: { session: demoSession },
        error: null,
      }),
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
        setTimeout(() => cb('SIGNED_IN', demoSession), 100);
        return {
          data: { subscription: { unsubscribe: () => {} } },
        };
      },
      signOut: async () => ({ error: null }),
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      updateUser: async () => ({ data: { user: demoSession.user }, error: null }),
      signInWithPassword: async () => ({
        data: { session: demoSession, user: demoSession.user },
        error: null,
      }),
      signUp: async () => ({
        data: { user: demoSession.user },
        error: null,
      }),
    },
  } as any;
}

/** Singleton istemci — uygulama genelinde tek instance */
export const supabase = getSupabaseClient();
