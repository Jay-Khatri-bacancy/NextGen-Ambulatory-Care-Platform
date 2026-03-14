import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { safeSupabaseConfig } from "@/lib/supabase/env";

export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(safeSupabaseConfig.url, safeSupabaseConfig.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component render where cookie mutation is not allowed.
        }
      },
    },
  });
}
