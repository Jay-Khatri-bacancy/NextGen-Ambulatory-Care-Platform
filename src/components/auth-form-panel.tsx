"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AuthMode = "login" | "signup";

type AuthFormPanelProps = {
  mode: AuthMode;
  message?: string;
  envReady: boolean;
  submitAction: (formData: FormData) => Promise<void>;
};

type AuthErrors = {
  email?: string;
  password?: string;
};

export default function AuthFormPanel({ mode, message, envReady, submitAction }: AuthFormPanelProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [clientInfo, setClientInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!clientInfo) return;
    const t = setTimeout(() => setClientInfo(null), 2600);
    return () => clearTimeout(t);
  }, [clientInfo]);

  const validate = (vEmail: string, vPassword: string): AuthErrors => {
    const next: AuthErrors = {};

    if (!vEmail.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vEmail)) next.email = "Enter a valid email address.";

    if (!vPassword) next.password = "Password is required.";
    else if (vPassword.length < 6) next.password = "Password must be at least 6 characters.";

    return next;
  };

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    const next = validate(email, password);
    setErrors(next);
    setTouched({ email: true, password: true });

    if (next.email || next.password) {
      e.preventDefault();
      setClientInfo("Please fix highlighted fields.");
    }
  };

  const title = mode === "login" ? "Login to your workspace" : "Create your account";
  const subtitle = mode === "login"
    ? "Use your credentials to continue into the platform."
    : "Sign up to access your healthcare platform workspace.";
  const kicker = mode === "login" ? "Secure Access" : "Workspace Onboarding";

  const emailError = touched.email ? errors.email : undefined;
  const passwordError = touched.password ? errors.password : undefined;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_45px_rgba(15,23,42,0.14)] sm:p-7">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-200/50 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-blue-200/50 blur-2xl" />

      <div className="relative">
        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-cyan-700">{kicker}</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{subtitle}</p>

        {message ? (
          <p className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-700">{message}</p>
        ) : null}
        {!envReady ? (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
            Supabase env is missing. Configure .env.local first.
          </p>
        ) : null}
        {clientInfo ? <p className="field-error mt-3">{clientInfo}</p> : null}

        <form className="mt-5 space-y-4" noValidate onSubmit={onSubmit}>
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-bold uppercase tracking-[0.06em] text-slate-600">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setTouched((p) => ({ ...p, email: true }));
                setErrors((prev) => ({ ...prev, email: validate(e.target.value, password).email }));
              }}
              className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100 ${emailError ? "border-rose-400 ring-rose-100" : "border-slate-300"}`}
              placeholder="provider@clinic.com"
              aria-invalid={Boolean(emailError)}
            />
            {emailError ? <p className="field-error">{emailError}</p> : null}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-bold uppercase tracking-[0.06em] text-slate-600">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setTouched((p) => ({ ...p, password: true }));
                setErrors((prev) => ({ ...prev, password: validate(email, e.target.value).password }));
              }}
              className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100 ${passwordError ? "border-rose-400 ring-rose-100" : "border-slate-300"}`}
              placeholder={mode === "login" ? "Enter password" : "Create password"}
              aria-invalid={Boolean(passwordError)}
            />
            {passwordError ? <p className="field-error">{passwordError}</p> : null}
          </div>

          <button
            type="submit"
            formAction={submitAction}
            className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-cyan-700 px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_20px_rgba(8,145,178,0.30)] transition hover:brightness-105"
          >
            {mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between gap-3 text-sm">
          {mode === "login" ? (
            <Link href="/auth/signup" className="font-semibold text-cyan-700 underline">Need account? Sign Up</Link>
          ) : (
            <Link href="/auth/login" className="font-semibold text-cyan-700 underline">Already registered? Login</Link>
          )}
          <Link href="/" className="text-slate-600 underline">Back to Landing</Link>
        </div>
      </div>
    </section>
  );
}
