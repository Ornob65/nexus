import { createClient, SupabaseClient } from '@supabase/supabase-js';

const getSupabaseClient = (): SupabaseClient | null => {
  const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
  const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase credentials missing. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your secrets.');
    return null;
  }

  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
    return null;
  }
};

const client = getSupabaseClient();

// Export a proxy that handles the null case gracefully
export const supabase = new Proxy({ configMissing: !client } as any, {
  get: (target, prop) => {
    if (prop === 'configMissing') return !client;
    if (!client) {
      // If the client is missing, return a function that logs a warning
      return () => {
        console.error(`Supabase client is not initialized. Cannot call "${String(prop)}". Please check your credentials.`);
        return {
          from: () => ({
            select: () => ({ order: () => Promise.resolve({ data: [], error: null }), single: () => Promise.resolve({ data: null, error: null }), eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
            insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
          }),
        };
      };
    }
    return (client as any)[prop];
  },
}) as SupabaseClient & { configMissing: boolean };
