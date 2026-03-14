import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { Appointment, Patient } from "@/lib/types";

const demoPatients: Patient[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    full_name: "Olivia Carter",
    dob: "1987-06-14",
    insurance_provider: "Blue Cross Blue Shield",
    chronic_flags: ["Type 2 Diabetes"],
    is_demo: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    full_name: "Noah Patel",
    dob: "1979-11-03",
    insurance_provider: "Aetna",
    chronic_flags: ["Hypertension", "Asthma"],
    is_demo: true,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    full_name: "Sophia Nguyen",
    dob: "1992-01-22",
    insurance_provider: "UnitedHealthcare",
    chronic_flags: ["None"],
    is_demo: true,
  },
];

const demoAppointments: Appointment[] = [
  {
    id: "aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    patient_id: "11111111-1111-4111-8111-111111111111",
    provider_name: "Dr. Priya Shah",
    appointment_at: "2026-03-16T10:30:00.000Z",
    status: "Scheduled",
    reason: "Quarterly diabetes follow-up",
    is_demo: true,
  },
  {
    id: "bbbbbbb2-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
    patient_id: "22222222-2222-4222-8222-222222222222",
    provider_name: "Dr. Ethan Miles",
    appointment_at: "2026-03-16T14:00:00.000Z",
    status: "Checked-In",
    reason: "Blood pressure review",
    is_demo: true,
  },
  {
    id: "ccccccc3-cccc-4ccc-8ccc-ccccccccccc3",
    patient_id: "33333333-3333-4333-8333-333333333333",
    provider_name: "Dr. Ana Rivera",
    appointment_at: "2026-03-17T09:15:00.000Z",
    status: "Scheduled",
    reason: "Annual preventive exam",
    is_demo: true,
  },
];

export async function getOverviewData() {
  if (!hasSupabaseEnv) {
    return { patients: demoPatients, appointments: demoAppointments, source: "demo" as const };
  }

  try {
    const supabase = await createServerSupabaseClient();

    const [patientsResult, appointmentsResult] = await Promise.all([
      supabase
        .from("patients")
        .select("id, full_name, dob, insurance_provider, chronic_flags, is_demo")
        .eq("is_demo", true)
        .order("full_name", { ascending: true }),
      supabase
        .from("appointments")
        .select("id, patient_id, provider_name, appointment_at, status, reason, is_demo")
        .eq("is_demo", true)
        .order("appointment_at", { ascending: true }),
    ]);

    if (patientsResult.error || appointmentsResult.error) {
      return { patients: demoPatients, appointments: demoAppointments, source: "fallback" as const };
    }

    return {
      patients: (patientsResult.data ?? []) as Patient[],
      appointments: (appointmentsResult.data ?? []) as Appointment[],
      source: "supabase" as const,
    };
  } catch {
    return { patients: demoPatients, appointments: demoAppointments, source: "fallback" as const };
  }
}
