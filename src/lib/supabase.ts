import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Environment variables or localStorage override configured by user in Settings
const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('foodrescue_supabase_url') : null;
const storedKey = typeof window !== 'undefined' ? localStorage.getItem('foodrescue_supabase_key') : null;

export const supabaseUrl = storedUrl || envUrl;
export const supabaseAnonKey = storedKey || envKey;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id')
);

let supabaseInstance: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } catch (err) {
    console.warn('Failed to initialize Supabase client:', err);
  }
}

export const supabase = supabaseInstance;

/**
 * Tests connection to configured Supabase database
 */
export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
  latencyMs?: number;
}> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      success: false,
      message: 'Supabase credentials are not configured. Running in Local High-Performance Sandbox Mode.'
    };
  }

  const start = performance.now();
  try {
    const { error } = await supabase.from('organizations').select('count', { count: 'exact', head: true });
    const latency = Math.round(performance.now() - start);

    if (error) {
      // Table might not be migrated yet
      return {
        success: true,
        message: `Connected to Supabase endpoint (${latency}ms). Database schema needs initialization using schema.sql.`,
        latencyMs: latency
      };
    }

    return {
      success: true,
      message: `Active Supabase PostgreSQL connection verified (${latency}ms latency).`,
      latencyMs: latency
    };
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Unknown connection error'
    };
  }
}
