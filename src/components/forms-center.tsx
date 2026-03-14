"use client";

import { useEffect, useState } from "react";
import CustomDatePicker from "@/components/custom-date-picker";

type FormState = {
  fullName: string;
  email: string;
  password: string;
  amount: string;
  appointmentDate: Date | null;
  notes: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;
type NotifyType = "success" | "error" | "warning" | "info";

export default function FormsCenter() {
  const [form, setForm] = useState<FormState>({
    fullName: "",
    email: "",
    password: "",
    amount: "",
    appointmentDate: null,
    notes: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: NotifyType; text: string } | null>(null);

  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 2800);
    return () => clearTimeout(t);
  }, [notification]);

  const validate = (state: FormState): FormErrors => {
    const next: FormErrors = {};

    if (!state.fullName.trim()) next.fullName = "Full name is required.";
    else if (state.fullName.trim().length < 3) next.fullName = "Full name should be at least 3 characters.";

    if (!state.email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) next.email = "Enter a valid email address.";

    if (!state.password) next.password = "Password is required.";
    else if (state.password.length < 8) next.password = "Password must be at least 8 characters.";

    if (!state.amount.trim()) next.amount = "Amount is required.";
    else if (!/^\d+(\.\d{1,2})?$/.test(state.amount)) next.amount = "Amount must be numeric.";

    if (!state.appointmentDate) next.appointmentDate = "Appointment date is required.";

    if (state.notes && state.notes.trim().length > 280) next.notes = "Notes can be at most 280 characters.";

    return next;
  };

  const setField = (field: keyof FormState, value: FormState[keyof FormState]) => {
    const next = { ...form, [field]: value };
    setForm(next);
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validate(next)[field] }));
  };

  const submit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setTouched({ fullName: true, email: true, password: true, amount: true, appointmentDate: true, notes: true });

    if (Object.keys(nextErrors).length) {
      setNotification({ type: "warning", text: "Please fix validation errors before submitting." });
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const apiFailed = Math.random() < 0.12;
      setSubmitting(false);

      if (apiFailed) {
        setNotification({ type: "error", text: "Submission failed due to a network issue. Please retry." });
        return;
      }

      setNotification({ type: "success", text: "Form submitted successfully." });
      setForm({ fullName: "", email: "", password: "", amount: "", appointmentDate: null, notes: "" });
      setTouched({});
      setErrors({});
    }, 860);
  };

  const errorClass = (field: keyof FormState) =>
    touched[field] && errors[field] ? "border-rose-400 ring-rose-100" : "border-slate-300";

  return (
    <section className="section-card section-pad relative overflow-hidden forms-enter">
      {notification ? (
        <div className={`corner-notify ${notification.type === "success" ? "ok" : notification.type === "error" ? "fail" : notification.type === "warning" ? "warn" : "info"}`} role="status" aria-live="polite">
          {notification.text}
        </div>
      ) : null}

      <div className="forms-head">
        <h2 className="text-xl font-bold text-slate-900">Form Center</h2>
        <button type="button" className="btn-secondary" onClick={() => setNotification({ type: "info", text: "All validation runs on custom client logic." })}>Validation Info</button>
      </div>
      <p className="mt-1 text-sm text-slate-600">Custom validation, custom date picker, responsive layout, and animated feedback. No native browser validation.</p>

      <form noValidate className="mt-4 form-grid-advanced" onSubmit={submit}>
        <fieldset className="form-block">
          <legend>Profile</legend>
          <div>
            <label htmlFor="fullName" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Full Name</label>
            <input id="fullName" value={form.fullName} onChange={(e) => setField("fullName", e.target.value)} aria-invalid={Boolean(touched.fullName && errors.fullName)} className={`w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 ${errorClass("fullName")}`} />
            {touched.fullName && errors.fullName ? <p className="field-error">{errors.fullName}</p> : null}
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Email</label>
            <input id="email" value={form.email} onChange={(e) => setField("email", e.target.value)} aria-invalid={Boolean(touched.email && errors.email)} className={`w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 ${errorClass("email")}`} />
            {touched.email && errors.email ? <p className="field-error">{errors.email}</p> : null}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Password</label>
            <input id="password" type="password" value={form.password} onChange={(e) => setField("password", e.target.value)} aria-invalid={Boolean(touched.password && errors.password)} className={`w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 ${errorClass("password")}`} />
            {touched.password && errors.password ? <p className="field-error">{errors.password}</p> : null}
          </div>
        </fieldset>

        <fieldset className="form-block">
          <legend>Appointment</legend>
          <div>
            <label htmlFor="amount" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Amount</label>
            <input id="amount" value={form.amount} onChange={(e) => setField("amount", e.target.value)} aria-invalid={Boolean(touched.amount && errors.amount)} className={`w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 ${errorClass("amount")}`} />
            {touched.amount && errors.amount ? <p className="field-error">{errors.amount}</p> : null}
          </div>

          <CustomDatePicker
            label="Appointment Date"
            value={form.appointmentDate}
            onChange={(d) => setField("appointmentDate", d)}
            error={touched.appointmentDate ? errors.appointmentDate : undefined}
          />

          <div>
            <label htmlFor="notes" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">Notes</label>
            <textarea id="notes" value={form.notes} onChange={(e) => setField("notes", e.target.value)} className={`w-full min-h-[110px] rounded-xl border bg-white px-3 py-2 text-sm outline-none transition focus:border-cyan-600 focus:ring-2 ${errorClass("notes")}`} />
            {touched.notes && errors.notes ? <p className="field-error">{errors.notes}</p> : null}
          </div>
        </fieldset>

        <div className="form-actions-row">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? <span className="inline-flex items-center gap-2"><span className="mini-spinner" />Submitting...</span> : "Submit Form"}
          </button>
        </div>
      </form>
    </section>
  );
}
