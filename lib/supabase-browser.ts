import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _browserClient: SupabaseClient | null = null;

/**
 * Returns a Supabase client configured for client-side use (includes realtime).
 * Returns null when credentials are not configured (demo mode).
 * Safe to call from both client components and server — on the server it always returns null.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null; // SSR guard

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !url || url === "your-supabase-url" ||
    !key || key === "your-supabase-anon-key"
  ) {
    return null;
  }

  if (!_browserClient) {
    _browserClient = createClient(url, key, {
      realtime: { params: { eventsPerSecond: 10 } },
    });
  }

  return _browserClient;
}

export const DEMO_USER = {
  id: "u1",
  full_name: "Aria Patel",
  email: "aria.patel@example.com",
};
