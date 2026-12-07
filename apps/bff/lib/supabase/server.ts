import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { isSupabaseConfigured } from "./client";

/**
 * Cliente server-side.
 * Preferência: SUPABASE_SECRET_KEY (sb_secret_ / service_role).
 * Fallback: chave pública (anon / sb_publishable_).
 */
export function createServerSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured()) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();

  return createClient<Database>(url, secret || anon, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
