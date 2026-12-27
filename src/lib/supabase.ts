import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const authConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let supabase: SupabaseClient;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      fetch(input, init) {
        if (typeof window === 'undefined') return fetch(input, init);
        const url = new URL(input instanceof Request ? input.url : String(input));
        if (url.origin !== new URL(supabaseUrl).origin) return fetch(input, init);
        return fetch('/api/account' + url.pathname + url.search, init);
      },
    },
  });
} else {
  // Build-time fallback: create a no-op proxy that won't crash during SSR/static export
  supabase = new Proxy({} as SupabaseClient, {
    get() {
      return new Proxy(() => Promise.resolve({ data: null, error: null }), {
        get() {
          return () => Promise.resolve({ data: { session: null, subscription: { unsubscribe: () => {} } }, error: null });
        },
      });
    },
  });
}

export { supabase };
