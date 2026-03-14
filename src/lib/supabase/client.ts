import { createBrowserClient } from "@supabase/ssr";
import { safeSupabaseConfig } from "@/lib/supabase/env";

export function createClientSupabaseClient() {
  return createBrowserClient(safeSupabaseConfig.url, safeSupabaseConfig.anonKey);
}
