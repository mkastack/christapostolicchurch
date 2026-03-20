import { createClient } from '@supabase/supabase-js';

// --- RESTORATION NOTE ---
// To restore your site content, please replace the values below with your actual 
// Supabase Project URL and Anon Key found in your Supabase Dashboard:
// Settings -> API -> Project URL & anon public key
// -------------------------

const supabaseUrl = 'https://fljpnzagkandigyjuipi.supabase.co'; // Replace with your Project URL if different
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY_HERE';

let supabase_client;

try {
  if (!supabaseUrl || supabaseUrl.includes('YOUR_')) {
    throw new Error("Supabase URL not configured");
  }
  if (!supabaseAnonKey || supabaseAnonKey.includes('YOUR_')) {
    throw new Error("Supabase Anon Key not configured");
  }
  supabase_client = createClient(supabaseUrl, supabaseAnonKey);
} catch (error) {
  console.error("Supabase client initialization failed:", error);
  // Create a functional mock to prevent app crashes during setup
  supabase_client = {
    from: () => ({
      select: () => ({
        order: () => ({
          order: () => Promise.resolve({ data: [], error: null }),
          single: () => Promise.resolve({ data: null, error: null })
        }),
        eq: () => ({
          single: async () => ({ data: null, error: null })
        }),
        single: async () => ({ data: null, error: null })
      }),
      upsert: async () => ({ error: null }),
      insert: async () => ({ error: null }),
      delete: () => ({ eq: () => Promise.resolve({ error: null }) })
    }),
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: { message: "Storage not configured" } }),
        getPublicUrl: () => ({ data: { publicUrl: "" } })
      })
    }
  } as any;
}

export const supabase = supabase_client;

