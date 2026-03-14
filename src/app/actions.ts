"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type ToastStatus = "success" | "error" | "info";
type PortalView =
  | "dashboard"
  | "forms"
  | "patients"
  | "appointments"
  | "prescriptions"
  | "labs"
  | "claims"
  | "referrals"
  | "inventory"
  | "documents"
  | "reports"
  | "blueprint";

const SAFE_TEXT = /^[a-zA-Z0-9\s.,\-()/:%+#&']+$/;

function withMessage(path: string, message: string) {
  return `${path}?message=${encodeURIComponent(message)}`;
}

function portalPath(message: string, status: ToastStatus = "info", view: PortalView = "dashboard") {
  const params = new URLSearchParams({ message, status, view });
  return `/portal?${params.toString()}`;
}

async function requireUserId() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(withMessage("/auth/login", "Sign in required."));
  }

  return { supabase, userId: user.id };
}

function assertText(raw: unknown, field: string, min: number, max: number) {
  const value = String(raw || "").trim();
  if (!value) throw new Error(`${field} is required.`);
  if (value.length < min || value.length > max) {
    throw new Error(`${field} must be between ${min} and ${max} characters.`);
  }
  if (!SAFE_TEXT.test(value)) {
    throw new Error(`${field} contains invalid characters.`);
  }
  return value;
}

function assertNumber(raw: unknown, field: string, min: number, max: number) {
  const value = Number(String(raw ?? "").trim());
  if (Number.isNaN(value)) throw new Error(`${field} must be a valid number.`);
  if (value < min || value > max) throw new Error(`${field} must be between ${min} and ${max}.`);
  return value;
}

function assertDateTime(raw: unknown, field: string) {
  const value = String(raw || "").trim();
  if (!value) throw new Error(`${field} is required.`);
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error(`${field} is invalid.`);
  return d;
}

function assertFutureDateTime(raw: unknown, field: string) {
  const d = assertDateTime(raw, field);
  const now = Date.now();
  if (d.getTime() < now - 5 * 60 * 1000) {
    throw new Error(`${field} must be now or in the future.`);
  }
  return d;
}

function assertDate(raw: unknown, field: string) {
  const value = String(raw || "").trim();
  if (!value) throw new Error(`${field} is required.`);
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) throw new Error(`${field} is invalid.`);
  return value;
}

function handlePortalError(error: unknown, view: PortalView) {
  const message = error instanceof Error ? error.message : "Unexpected error";
  redirect(portalPath(message, "error", view));
}

export async function signInAction(formData: FormData) {
  if (!hasSupabaseEnv) {
    redirect(withMessage("/auth/login", "Set Supabase env vars first."));
  }

  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "").trim();

  if (!email || !password) {
    redirect(withMessage("/auth/login", "Email and password are required."));
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(withMessage("/auth/login", error.message));
  }

  revalidatePath("/portal");
  redirect("/portal?view=dashboard&status=success&message=Welcome+back");
}

export async function signUpAction(formData: FormData) {
  if (!hasSupabaseEnv) {
    redirect(withMessage("/auth/login", "Set Supabase env vars first."));
  }

  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "").trim();

  if (!email || !password) {
    redirect(withMessage("/auth/login", "Email and password are required."));
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    redirect(withMessage("/auth/login", error.message));
  }

  redirect(withMessage("/auth/login", "Account created. You can now sign in."));
}

export async function signOutAction() {
  if (!hasSupabaseEnv) {
    redirect("/");
  }

  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}


export async function createPatientAction(formData: FormData) {
  try {
    if (!hasSupabaseEnv) throw new Error("Configure Supabase to add patients.");

    const fullName = assertText(formData.get("full_name"), "Patient name", 3, 120);
    const dob = assertDate(formData.get("dob"), "Date of birth");
    const insuranceProvider = assertText(formData.get("insurance_provider"), "Insurance provider", 2, 120);
    const chronicRaw = String(formData.get("chronic_flags") || "").trim();
    const chronicFlags = chronicRaw
      ? chronicRaw.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 10)
      : [];

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("patients").insert({
      full_name: fullName,
      dob,
      insurance_provider: insuranceProvider,
      chronic_flags: chronicFlags,
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Patient added.", "success", "patients"));
  } catch (error) {
    handlePortalError(error, "patients");
  }
}
export async function createAppointmentAction(formData: FormData) {
  try {
    if (!hasSupabaseEnv) throw new Error("Configure Supabase to add appointments.");

    const patientId = assertText(formData.get("patient_id"), "Patient", 2, 80);
    const providerName = assertText(formData.get("provider_name"), "Provider", 3, 80);
    const appointmentAt = assertFutureDateTime(formData.get("appointment_at"), "Appointment date");
    const reason = assertText(formData.get("reason"), "Reason", 5, 300);

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("appointments").insert({
      patient_id: patientId,
      provider_name: providerName,
      appointment_at: appointmentAt.toISOString(),
      status: "Scheduled",
      reason,
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Appointment created.", "success", "appointments"));
  } catch (error) {
    handlePortalError(error, "appointments");
  }
}

export async function createPrescriptionAction(formData: FormData) {
  try {
    const patientId = assertText(formData.get("patient_id"), "Patient", 2, 80);
    const medication = assertText(formData.get("medication"), "Medication", 2, 120);
    const dosage = assertText(formData.get("dosage"), "Dosage", 1, 60);
    const frequency = assertText(formData.get("frequency"), "Frequency", 2, 80);

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("prescriptions").insert({
      patient_id: patientId,
      medication,
      dosage,
      frequency,
      status: "Active",
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Prescription added.", "success", "prescriptions"));
  } catch (error) {
    handlePortalError(error, "prescriptions");
  }
}

export async function createLabResultAction(formData: FormData) {
  try {
    const patientId = assertText(formData.get("patient_id"), "Patient", 2, 80);
    const testName = assertText(formData.get("test_name"), "Test name", 2, 120);
    const resultValue = assertText(formData.get("result_value"), "Result value", 1, 40);
    const unit = assertText(formData.get("unit"), "Unit", 1, 20);
    const observedAt = assertDateTime(formData.get("observed_at"), "Observed date");

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("lab_results").insert({
      patient_id: patientId,
      test_name: testName,
      result_value: resultValue,
      unit,
      observed_at: observedAt.toISOString(),
      status: "Normal",
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Lab result added.", "success", "labs"));
  } catch (error) {
    handlePortalError(error, "labs");
  }
}

export async function createClaimAction(formData: FormData) {
  try {
    const patientId = assertText(formData.get("patient_id"), "Patient", 2, 80);
    const payer = assertText(formData.get("payer"), "Payer", 2, 120);
    const amount = assertNumber(formData.get("amount"), "Amount", 1, 100000);
    const submittedAt = assertDateTime(formData.get("submitted_at"), "Submitted date");

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("claims").insert({
      patient_id: patientId,
      payer,
      amount,
      claim_status: "Submitted",
      submitted_at: submittedAt.toISOString(),
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Claim logged.", "success", "claims"));
  } catch (error) {
    handlePortalError(error, "claims");
  }
}

export async function createReferralAction(formData: FormData) {
  try {
    const patientId = assertText(formData.get("patient_id"), "Patient", 2, 80);
    const specialty = assertText(formData.get("specialty"), "Specialty", 2, 100);
    const referredTo = assertText(formData.get("referred_to"), "Referred to", 3, 120);
    const followUpDate = assertDate(formData.get("follow_up_date"), "Follow up date");

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("referrals").insert({
      patient_id: patientId,
      specialty,
      referred_to: referredTo,
      referral_status: "Pending",
      follow_up_date: followUpDate,
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Referral created.", "success", "referrals"));
  } catch (error) {
    handlePortalError(error, "referrals");
  }
}

export async function createInventoryAction(formData: FormData) {
  try {
    const itemName = assertText(formData.get("item_name"), "Item name", 2, 120);
    const category = assertText(formData.get("category"), "Category", 2, 80);
    const quantity = assertNumber(formData.get("quantity"), "Quantity", 0, 100000);
    const reorderLevel = assertNumber(formData.get("reorder_level"), "Reorder level", 0, 100000);

    const status = quantity <= reorderLevel * 0.5 ? "Critical" : quantity <= reorderLevel ? "Low" : "Healthy";

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("inventory_items").insert({
      item_name: itemName,
      category,
      quantity,
      reorder_level: reorderLevel,
      status,
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Inventory item created.", "success", "inventory"));
  } catch (error) {
    handlePortalError(error, "inventory");
  }
}

export async function createDocumentAction(formData: FormData) {
  try {
    const patientId = assertText(formData.get("patient_id"), "Patient", 2, 80);
    const documentName = assertText(formData.get("document_name"), "Document name", 2, 120);
    const documentType = assertText(formData.get("document_type"), "Document type", 2, 80);

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("documents").insert({
      patient_id: patientId,
      document_name: documentName,
      document_type: documentType,
      uploaded_at: new Date().toISOString(),
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Document record added.", "success", "documents"));
  } catch (error) {
    handlePortalError(error, "documents");
  }
}

export async function createReportAction(formData: FormData) {
  try {
    const reportName = assertText(formData.get("report_name"), "Report name", 3, 120);
    const reportType = assertText(formData.get("report_type"), "Report type", 2, 80);
    const periodLabel = assertText(formData.get("period_label"), "Period label", 2, 80);

    const { supabase, userId } = await requireUserId();
    const { error } = await supabase.from("reports").insert({
      report_name: reportName,
      report_type: reportType,
      period_label: periodLabel,
      generated_at: new Date().toISOString(),
      owner_id: userId,
      is_demo: false,
    });
    if (error) throw new Error(error.message);

    revalidatePath("/portal");
    redirect(portalPath("Report snapshot created.", "success", "reports"));
  } catch (error) {
    handlePortalError(error, "reports");
  }
}


