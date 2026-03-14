import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import PlatformSidebar, { type PortalView } from "@/components/platform-sidebar";
import ModernAdminDashboard from "@/components/modern-admin-dashboard";
import {
  createAppointmentAction,
  createClaimAction,
  createDocumentAction,
  createInventoryAction,
  createLabResultAction,
  createPatientAction,
  createPrescriptionAction,
  createReferralAction,
  createReportAction,
  signOutAction,
} from "@/app/actions";
import { advancedFeatures, coreFeatures, keyMetrics } from "@/lib/blueprint";
import type {
  Appointment,
  Claim,
  DocumentItem,
  InventoryItem,
  LabResult,
  Patient,
  Prescription,
  Referral,
  ReportItem,
} from "@/lib/types";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const portalViews: PortalView[] = [
  "dashboard",
  "patients",
  "appointments",
  "prescriptions",
  "labs",
  "claims",
  "referrals",
  "inventory",
  "documents",
  "reports",
  "blueprint",
];

function isPortalView(value: string | undefined): value is PortalView {
  return value ? portalViews.includes(value as PortalView) : false;
}

function fmtDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString();
}

function fmtDateTime(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString();
}

function patientSelect(patients: Patient[], name: string, help: string) {
  return (
    <select name={name} required className="form-select" title={help}>
      <option value="">Select patient</option>
      {patients.map((patient) => (
        <option key={patient.id} value={patient.id}>
          {patient.full_name}
        </option>
      ))}
    </select>
  );
}

function InputField({ label, tip, children }: { label: string; tip: string; children: ReactNode }) {
  return (
    <div className="form-group">
      <label className="form-label">
        {label}
        <span className="form-help" title={tip}>
          ?
        </span>
      </label>
      {children}
    </div>
  );
}

function DataTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; status?: string; view?: string }>;
}) {
  if (!hasSupabaseEnv) {
    return (
      <main className="shell">
        <section className="section-card section-pad">
          <h1 className="text-2xl font-bold">Supabase not configured</h1>
          <p className="mt-2 text-sm text-slate-600">Set .env.local and run supabase/seed.sql, then reload.</p>
          <Link href="/" className="btn-secondary mt-4">
            Back to website
          </Link>
        </section>
      </main>
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?message=Please+sign+in+to+open+the+portal");

  const ownOrDemo = `owner_id.eq.${user.id},is_demo.eq.true`;
  const [
    patientsResult,
    appointmentsResult,
    prescriptionsResult,
    labResultsResult,
    claimsResult,
    referralsResult,
    inventoryResult,
    documentsResult,
    reportsResult,
  ] = await Promise.all([
    supabase.from("patients").select("id, full_name, dob, insurance_provider, chronic_flags, is_demo").or(ownOrDemo).order("full_name", { ascending: true }),
    supabase.from("appointments").select("id, patient_id, provider_name, appointment_at, status, reason, is_demo").or(ownOrDemo).order("appointment_at", { ascending: true }),
    supabase.from("prescriptions").select("id, patient_id, medication, dosage, frequency, status, is_demo").or(ownOrDemo).order("created_at", { ascending: false }),
    supabase.from("lab_results").select("id, patient_id, test_name, result_value, unit, observed_at, status, is_demo").or(ownOrDemo).order("observed_at", { ascending: false }),
    supabase.from("claims").select("id, patient_id, payer, amount, claim_status, submitted_at, is_demo").or(ownOrDemo).order("submitted_at", { ascending: false }),
    supabase.from("referrals").select("id, patient_id, specialty, referred_to, referral_status, follow_up_date, is_demo").or(ownOrDemo).order("follow_up_date", { ascending: true }),
    supabase.from("inventory_items").select("id, item_name, category, quantity, reorder_level, status, is_demo").or(ownOrDemo).order("item_name", { ascending: true }),
    supabase.from("documents").select("id, patient_id, document_name, document_type, uploaded_at, is_demo").or(ownOrDemo).order("uploaded_at", { ascending: false }),
    supabase.from("reports").select("id, report_name, report_type, period_label, generated_at, is_demo").or(ownOrDemo).order("generated_at", { ascending: false }),
  ]);

  const patients = (patientsResult.data ?? []) as Patient[];
  const appointments = (appointmentsResult.data ?? []) as Appointment[];
  const prescriptions = (prescriptionsResult.data ?? []) as Prescription[];
  const labResults = (labResultsResult.data ?? []) as LabResult[];
  const claims = (claimsResult.data ?? []) as Claim[];
  const referrals = (referralsResult.data ?? []) as Referral[];
  const inventory = (inventoryResult.data ?? []) as InventoryItem[];
  const documents = (documentsResult.data ?? []) as DocumentItem[];
  const reports = (reportsResult.data ?? []) as ReportItem[];
  const queryErrors = [patientsResult.error, appointmentsResult.error, prescriptionsResult.error, labResultsResult.error, claimsResult.error, referralsResult.error, inventoryResult.error, documentsResult.error, reportsResult.error]
    .filter(Boolean)
    .map((x) => (x as { message: string }).message);
  const dataError = queryErrors.length ? queryErrors.join(" | ") : undefined;

  const resolved = await searchParams;
  const activeView: PortalView = isPortalView(resolved.view) ? resolved.view : "dashboard";
  const toastStatus = resolved.status === "success" || resolved.status === "error" ? resolved.status : "info";
  const byPatient = new Map(patients.map((p) => [p.id, p.full_name]));

  const claimStatus = ["Submitted", "In Review", "Approved", "Denied"].map((status) => ({
    label: status,
    value: claims.filter((x) => x.claim_status === status).length,
  }));

  const now = new Date();
  const appointmentsByDay = Array.from({ length: 7 }).map((_, idx) => {
    const day = new Date(now);
    day.setDate(now.getDate() - (6 - idx));
    const dayLabel = day.toLocaleDateString(undefined, { weekday: "short" });
    const value = appointments.filter((a) => {
      const ad = new Date(a.appointment_at);
      return ad.toDateString() === day.toDateString();
    }).length;
    return { label: dayLabel, value };
  });

  const claimsAmountByMonth = Array.from({ length: 6 }).map((_, idx) => {
    const base = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
    const label = base.toLocaleDateString(undefined, { month: "short" });
    const total = claims
      .filter((c) => {
        const cd = new Date(c.submitted_at);
        return cd.getFullYear() === base.getFullYear() && cd.getMonth() === base.getMonth();
      })
      .reduce((sum, c) => sum + c.amount, 0);
    return { label, value: Number(total.toFixed(2)) };
  });

  return (
    <main className="shell">
      <div className="admin-layout">
        <PlatformSidebar active={activeView} userEmail={user.email ?? undefined} />

        <div className="space-y-4">
          <section className="admin-header">
            <div className="orb orb-c" />
            <div className="orb orb-d" />
            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-cyan-200">Admin Workspace</p>
                <h1 className="mt-1 text-3xl font-bold">Clinical Operations Control Panel</h1>
                <p className="mt-1 text-sm text-slate-200">Use each module page to add data directly through forms.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/" className="btn-secondary">Website</Link>
                <form action={signOutAction}><button className="btn-secondary">Sign Out</button></form>
              </div>
            </div>
          </section>

          {resolved?.message ? <div className={`portal-toast portal-toast-${toastStatus}`}>{resolved.message}</div> : null}

          {activeView === "dashboard" ? (
            <ModernAdminDashboard
              monthlyAnalytics={claimsAmountByMonth}
              userActivity={appointmentsByDay}
              categoryDistribution={claimStatus}
              errorMessage={dataError}
              tableRows={appointments.map((row) => ({
                id: row.id,
                patientName: byPatient.get(row.patient_id) ?? "-",
                providerName: row.provider_name,
                status: row.status,
                reason: row.reason,
                appointmentAt: row.appointment_at,
              }))}
            />
          ) : null}

          {activeView === "blueprint" ? (
            <section className="section-card section-pad">
              <h2 className="text-xl font-bold">Blueprint Coverage</h2>
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-sm font-semibold">Core features tracked</p><p className="mt-1 text-2xl font-extrabold">{coreFeatures.length} / 23</p></div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-sm font-semibold">Advanced features roadmap</p><p className="mt-1 text-2xl font-extrabold">{advancedFeatures.length} / 15</p></div>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{keyMetrics.map((metric) => <div key={metric} className="list-row">{metric}</div>)}</div>
            </section>
          ) : null}

          {activeView === "patients" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Patient Registry</h3>
              <form action={createPatientAction} className="space-y-2">
                <InputField label="Patient name" tip="Full legal name"><input name="full_name" required minLength={3} maxLength={120} className="form-control" placeholder="Patient name" /></InputField>
                <InputField label="DOB" tip="YYYY-MM-DD"><input name="dob" type="date" required className="form-control" /></InputField>
                <InputField label="Insurance" tip="Primary insurance"><input name="insurance_provider" required minLength={2} maxLength={120} className="form-control" placeholder="Insurance provider" /></InputField>
                <InputField label="Chronic flags" tip="Comma-separated"><input name="chronic_flags" className="form-control" placeholder="e.g. Hypertension,Asthma" /></InputField>
                <button className="btn-primary w-full">Add Patient</button>
              </form>
              <DataTable headers={["Patient", "DOB", "Insurance", "Chronic Flags"]}>{patients.map((row) => (<tr key={row.id}><td>{row.full_name}</td><td>{fmtDate(row.dob)}</td><td>{row.insurance_provider}</td><td>{row.chronic_flags.length ? row.chronic_flags.join(", ") : "None"}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "appointments" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Appointments</h3>
              <form action={createAppointmentAction} className="space-y-2">
                <InputField label="Patient" tip="Patient for this appointment">{patientSelect(patients, "patient_id", "Select patient")}</InputField>
                <InputField label="Provider" tip="Assigned provider"><input name="provider_name" required minLength={3} maxLength={80} className="form-control" placeholder="Dr. name" /></InputField>
                <InputField label="Date and Time" tip="Schedule time"><input name="appointment_at" type="datetime-local" required className="form-control" /></InputField>
                <InputField label="Reason" tip="Visit purpose"><textarea name="reason" required minLength={5} maxLength={300} className="form-textarea" placeholder="Reason" /></InputField>
                <button className="btn-primary w-full">Create Appointment</button>
              </form>
              <DataTable headers={["Patient", "Provider", "Date", "Status", "Reason"]}>{appointments.map((row) => (<tr key={row.id}><td>{byPatient.get(row.patient_id) ?? "-"}</td><td>{row.provider_name}</td><td>{fmtDateTime(row.appointment_at)}</td><td>{row.status}</td><td>{row.reason}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "prescriptions" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Prescription Management</h3>
              <form action={createPrescriptionAction} className="space-y-2">
                {patientSelect(patients, "patient_id", "Patient for prescription")}
                <input name="medication" required minLength={2} maxLength={120} className="form-control" placeholder="Medication" />
                <input name="dosage" required minLength={1} maxLength={60} className="form-control" placeholder="Dosage" />
                <input name="frequency" required minLength={2} maxLength={80} className="form-control" placeholder="Frequency" />
                <button className="btn-primary w-full">Add Prescription</button>
              </form>
              <DataTable headers={["Patient", "Medication", "Dosage", "Frequency", "Status"]}>{prescriptions.map((row) => (<tr key={row.id}><td>{byPatient.get(row.patient_id) ?? "-"}</td><td>{row.medication}</td><td>{row.dosage}</td><td>{row.frequency}</td><td>{row.status}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "labs" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Lab Results</h3>
              <form action={createLabResultAction} className="space-y-2">
                {patientSelect(patients, "patient_id", "Patient for lab")}
                <input name="test_name" required minLength={2} maxLength={120} className="form-control" placeholder="Test name" />
                <input name="result_value" required minLength={1} maxLength={40} className="form-control" placeholder="Result value" />
                <input name="unit" required minLength={1} maxLength={20} className="form-control" placeholder="Unit" />
                <input name="observed_at" type="datetime-local" required className="form-control" />
                <button className="btn-primary w-full">Add Lab Result</button>
              </form>
              <DataTable headers={["Patient", "Test", "Result", "Unit", "Observed", "Status"]}>{labResults.map((row) => (<tr key={row.id}><td>{byPatient.get(row.patient_id) ?? "-"}</td><td>{row.test_name}</td><td>{row.result_value}</td><td>{row.unit}</td><td>{fmtDateTime(row.observed_at)}</td><td>{row.status}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "claims" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Claims and Billing</h3>
              <form action={createClaimAction} className="space-y-2">
                {patientSelect(patients, "patient_id", "Patient for claim")}
                <input name="payer" required minLength={2} maxLength={120} className="form-control" placeholder="Payer" />
                <input name="amount" type="number" min="1" max="100000" step="0.01" required className="form-control" placeholder="Amount" />
                <input name="submitted_at" type="datetime-local" required className="form-control" />
                <button className="btn-primary w-full">Create Claim</button>
              </form>
              <DataTable headers={["Patient", "Payer", "Amount", "Submitted", "Status"]}>{claims.map((row) => (<tr key={row.id}><td>{byPatient.get(row.patient_id) ?? "-"}</td><td>{row.payer}</td><td>${row.amount.toFixed(2)}</td><td>{fmtDateTime(row.submitted_at)}</td><td>{row.claim_status}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "referrals" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Referrals</h3>
              <form action={createReferralAction} className="space-y-2">
                {patientSelect(patients, "patient_id", "Patient for referral")}
                <input name="specialty" required minLength={2} maxLength={100} className="form-control" placeholder="Specialty" />
                <input name="referred_to" required minLength={3} maxLength={120} className="form-control" placeholder="Referred to" />
                <input name="follow_up_date" type="date" required className="form-control" />
                <button className="btn-primary w-full">Create Referral</button>
              </form>
              <DataTable headers={["Patient", "Specialty", "Referred To", "Follow Up", "Status"]}>{referrals.map((row) => (<tr key={row.id}><td>{byPatient.get(row.patient_id) ?? "-"}</td><td>{row.specialty}</td><td>{row.referred_to}</td><td>{fmtDate(row.follow_up_date)}</td><td>{row.referral_status}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "inventory" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Inventory</h3>
              <form action={createInventoryAction} className="space-y-2">
                <input name="item_name" required minLength={2} maxLength={120} className="form-control" placeholder="Item name" />
                <input name="category" required minLength={2} maxLength={80} className="form-control" placeholder="Category" />
                <div className="grid grid-cols-2 gap-2">
                  <input name="quantity" type="number" min="0" max="100000" required className="form-control" placeholder="Qty" />
                  <input name="reorder_level" type="number" min="0" max="100000" required className="form-control" placeholder="Reorder" />
                </div>
                <button className="btn-primary w-full">Add Inventory</button>
              </form>
              <DataTable headers={["Item", "Category", "Quantity", "Reorder Level", "Status"]}>{inventory.map((row) => (<tr key={row.id}><td>{row.item_name}</td><td>{row.category}</td><td>{row.quantity}</td><td>{row.reorder_level}</td><td>{row.status}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "documents" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Documents</h3>
              <form action={createDocumentAction} className="space-y-2">
                {patientSelect(patients, "patient_id", "Patient for document")}
                <input name="document_name" required minLength={2} maxLength={120} className="form-control" placeholder="Document name" />
                <input name="document_type" required minLength={2} maxLength={80} className="form-control" placeholder="Document type" />
                <button className="btn-primary w-full">Add Document</button>
              </form>
              <DataTable headers={["Patient", "Document", "Type", "Uploaded"]}>{documents.map((row) => (<tr key={row.id}><td>{byPatient.get(row.patient_id) ?? "-"}</td><td>{row.document_name}</td><td>{row.document_type}</td><td>{fmtDateTime(row.uploaded_at)}</td></tr>))}</DataTable>
            </article></section>
          ) : null}

          {activeView === "reports" ? (
            <section className="module-grid"><article className="module-card hover-lift"><h3>Reports</h3>
              <form action={createReportAction} className="space-y-2">
                <input name="report_name" required minLength={3} maxLength={120} className="form-control" placeholder="Report name" />
                <input name="report_type" required minLength={2} maxLength={80} className="form-control" placeholder="Type" />
                <input name="period_label" required minLength={2} maxLength={80} className="form-control" placeholder="Period label" />
                <button className="btn-primary w-full">Generate Snapshot</button>
              </form>
              <DataTable headers={["Report", "Type", "Period", "Generated"]}>{reports.map((row) => (<tr key={row.id}><td>{row.report_name}</td><td>{row.report_type}</td><td>{row.period_label}</td><td>{fmtDateTime(row.generated_at)}</td></tr>))}</DataTable>
            </article></section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
