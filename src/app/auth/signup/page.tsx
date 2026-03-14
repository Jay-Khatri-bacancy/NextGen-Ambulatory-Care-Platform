import { signUpAction } from "@/app/actions";
import AuthFormPanel from "@/components/auth-form-panel";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const resolved = await searchParams;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <AuthFormPanel
          mode="signup"
          message={resolved?.message}
          envReady={hasSupabaseEnv}
          submitAction={signUpAction}
        />
      </div>
    </main>
  );
}
