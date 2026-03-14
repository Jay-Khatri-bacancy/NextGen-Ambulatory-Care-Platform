export type Patient = {
  id: string;
  full_name: string;
  dob: string;
  insurance_provider: string;
  chronic_flags: string[];
  is_demo: boolean;
};

export type Appointment = {
  id: string;
  patient_id: string;
  provider_name: string;
  appointment_at: string;
  status: "Scheduled" | "Checked-In" | "Completed" | "Cancelled";
  reason: string;
  is_demo: boolean;
};

export type Prescription = {
  id: string;
  patient_id: string;
  medication: string;
  dosage: string;
  frequency: string;
  status: "Active" | "Paused" | "Completed";
  is_demo: boolean;
};

export type LabResult = {
  id: string;
  patient_id: string;
  test_name: string;
  result_value: string;
  unit: string;
  observed_at: string;
  status: "Normal" | "Abnormal" | "Critical";
  is_demo: boolean;
};

export type Claim = {
  id: string;
  patient_id: string;
  payer: string;
  amount: number;
  claim_status: "Submitted" | "In Review" | "Approved" | "Denied";
  submitted_at: string;
  is_demo: boolean;
};

export type Referral = {
  id: string;
  patient_id: string;
  specialty: string;
  referred_to: string;
  referral_status: "Pending" | "Accepted" | "Completed";
  follow_up_date: string;
  is_demo: boolean;
};

export type InventoryItem = {
  id: string;
  item_name: string;
  category: string;
  quantity: number;
  reorder_level: number;
  status: "Healthy" | "Low" | "Critical";
  is_demo: boolean;
};

export type DocumentItem = {
  id: string;
  patient_id: string;
  document_name: string;
  document_type: string;
  uploaded_at: string;
  is_demo: boolean;
};

export type ReportItem = {
  id: string;
  report_name: string;
  report_type: string;
  period_label: string;
  generated_at: string;
  is_demo: boolean;
};
