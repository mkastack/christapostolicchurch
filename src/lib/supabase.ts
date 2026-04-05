import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Set these in a `.env` file in the project root (see `.env.example`):
 *   VITE_SUPABASE_URL
 *   VITE_SUPABASE_ANON_KEY
 * Restart the dev server after changing `.env`.
 */
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? "";
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? "";

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isConfigured) {
  console.warn(
    "[Supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and add your keys from Supabase → Settings → API."
  );
}

const mockResult = { data: null, error: null };
const mockQueryBuilder = {
  select: () => mockQueryBuilder,
  insert: () => mockQueryBuilder,
  update: () => mockQueryBuilder,
  upsert: () => mockQueryBuilder,
  delete: () => mockQueryBuilder,
  eq: () => mockQueryBuilder,
  order: () => mockQueryBuilder,
  single: () => Promise.resolve(mockResult),
  then: (resolve: (v: typeof mockResult) => void) => resolve(mockResult),
};

function createMockClient(): SupabaseClient {
  return {
    from: () => mockQueryBuilder,
    storage: {
      from: () => ({
        upload: async () => ({
          data: null,
          error: {
            message:
              "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and restart Vite.",
          },
        }),
        getPublicUrl: (path: string) => ({
          data: { publicUrl: path ? `https://example.invalid/${path}` : "" },
        }),
      }),
    },
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  } as unknown as SupabaseClient;
}

export const supabase: SupabaseClient = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient();

export const isSupabaseConfigured = isConfigured;
