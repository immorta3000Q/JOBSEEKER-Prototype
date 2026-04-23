import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

/**
 * Returns a Supabase client only when valid credentials are configured.
 * Returns null in demo/mock mode so callers can fall back gracefully.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || url === "your-supabase-url" || !key || key === "your-supabase-anon-key") {
    return null; // demo mode — use mock data
  }

  if (!_client) {
    _client = createClient(url, key);
  }

  return _client;
}
