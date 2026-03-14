const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const hasSupabaseEnv = Boolean(supabaseUrl && supabaseAnonKey);

export const safeSupabaseConfig = {
  url: supabaseUrl || "https://example.supabase.co",
  anonKey: supabaseAnonKey || "public-anon-key",
};
