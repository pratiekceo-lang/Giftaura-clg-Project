import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

const metaEnv = (import.meta as any)?.env;
const supabaseUrl = metaEnv?.VITE_SUPABASE_URL || 'https://lbajdxchigeihwelrmii.supabase.co';
const supabaseAnonKey = metaEnv?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_MjhXt927OGpmpW7-6wLQ7w_GxU5_0td';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Giftora Supabase] Warning: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. Please check your .env.local file.'
  );
}

export const supabase = createClient<any>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
  global: {
    headers: {
      'x-application-name': 'giftora-ecommerce',
    },
  },
});

/**
 * Health check helper to test database connectivity
 */
export async function testSupabaseConnection(): Promise<{ ok: boolean; message: string }> {
  try {
    const { error } = await supabase.from('products').select('count', { count: 'exact', head: true });
    if (error) {
      return { ok: false, message: error.message };
    }
    return { ok: true, message: 'Connected to Supabase successfully' };
  } catch (err: any) {
    return { ok: false, message: err?.message || 'Failed to connect to Supabase' };
  }
}
