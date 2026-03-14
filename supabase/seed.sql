-- Enable uuid generation
create extension if not exists "pgcrypto";

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  full_name text not null,
  dob date not null,
  insurance_provider text not null,
  chronic_flags text[] not null default '{}',
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  provider_name text not null,
  appointment_at timestamptz not null,
  status text not null check (status in ('Scheduled', 'Checked-In', 'Completed', 'Cancelled')),
  reason text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  medication text not null,
  dosage text not null,
  frequency text not null,
  status text not null check (status in ('Active', 'Paused', 'Completed')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.lab_results (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  test_name text not null,
  result_value text not null,
  unit text not null,
  observed_at timestamptz not null,
  status text not null check (status in ('Normal', 'Abnormal', 'Critical')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  payer text not null,
  amount numeric(10, 2) not null,
  claim_status text not null check (claim_status in ('Submitted', 'In Review', 'Approved', 'Denied')),
  submitted_at timestamptz not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  specialty text not null,
  referred_to text not null,
  referral_status text not null check (referral_status in ('Pending', 'Accepted', 'Completed')),
  follow_up_date date not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  item_name text not null,
  category text not null,
  quantity integer not null,
  reorder_level integer not null,
  status text not null check (status in ('Healthy', 'Low', 'Critical')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  document_name text not null,
  document_type text not null,
  uploaded_at timestamptz not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  report_name text not null,
  report_type text not null,
  period_label text not null,
  generated_at timestamptz not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.prescriptions enable row level security;
alter table public.lab_results enable row level security;
alter table public.claims enable row level security;
alter table public.referrals enable row level security;
alter table public.inventory_items enable row level security;
alter table public.documents enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Read own or demo patients" on public.patients;
create policy "Read own or demo patients"
  on public.patients for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own patients" on public.patients;
create policy "Insert own patients"
  on public.patients for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo appointments" on public.appointments;
create policy "Read own or demo appointments"
  on public.appointments for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own appointments" on public.appointments;
create policy "Insert own appointments"
  on public.appointments for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo prescriptions" on public.prescriptions;
create policy "Read own or demo prescriptions"
  on public.prescriptions for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own prescriptions" on public.prescriptions;
create policy "Insert own prescriptions"
  on public.prescriptions for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo lab results" on public.lab_results;
create policy "Read own or demo lab results"
  on public.lab_results for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own lab results" on public.lab_results;
create policy "Insert own lab results"
  on public.lab_results for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo claims" on public.claims;
create policy "Read own or demo claims"
  on public.claims for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own claims" on public.claims;
create policy "Insert own claims"
  on public.claims for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo referrals" on public.referrals;
create policy "Read own or demo referrals"
  on public.referrals for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own referrals" on public.referrals;
create policy "Insert own referrals"
  on public.referrals for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo inventory" on public.inventory_items;
create policy "Read own or demo inventory"
  on public.inventory_items for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own inventory" on public.inventory_items;
create policy "Insert own inventory"
  on public.inventory_items for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo documents" on public.documents;
create policy "Read own or demo documents"
  on public.documents for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own documents" on public.documents;
create policy "Insert own documents"
  on public.documents for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Read own or demo reports" on public.reports;
create policy "Read own or demo reports"
  on public.reports for select
  using (is_demo = true or auth.uid() = owner_id);

drop policy if exists "Insert own reports" on public.reports;
create policy "Insert own reports"
  on public.reports for insert
  with check (auth.uid() = owner_id);

insert into public.patients (id, owner_id, full_name, dob, insurance_provider, chronic_flags, is_demo)
values
  ('11111111-1111-4111-8111-111111111111', null, 'Olivia Carter', '1987-06-14', 'Blue Cross Blue Shield', '{Type 2 Diabetes}', true),
  ('22222222-2222-4222-8222-222222222222', null, 'Noah Patel', '1979-11-03', 'Aetna', '{Hypertension,Asthma}', true),
  ('33333333-3333-4333-8333-333333333333', null, 'Sophia Nguyen', '1992-01-22', 'UnitedHealthcare', '{None}', true)
on conflict (id) do nothing;

insert into public.appointments (id, owner_id, patient_id, provider_name, appointment_at, status, reason, is_demo)
values
  ('aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', null, '11111111-1111-4111-8111-111111111111', 'Dr. Priya Shah', '2026-03-16T10:30:00Z', 'Scheduled', 'Quarterly diabetes follow-up', true),
  ('bbbbbbb2-bbbb-4bbb-8bbb-bbbbbbbbbbb2', null, '22222222-2222-4222-8222-222222222222', 'Dr. Ethan Miles', '2026-03-16T14:00:00Z', 'Checked-In', 'Blood pressure review', true),
  ('ccccccc3-cccc-4ccc-8ccc-ccccccccccc3', null, '33333333-3333-4333-8333-333333333333', 'Dr. Ana Rivera', '2026-03-17T09:15:00Z', 'Scheduled', 'Annual preventive exam', true)
on conflict (id) do nothing;

insert into public.prescriptions (id, owner_id, patient_id, medication, dosage, frequency, status, is_demo)
values
  ('ddddddd4-dddd-4ddd-8ddd-ddddddddddd4', null, '11111111-1111-4111-8111-111111111111', 'Metformin', '500mg', 'Twice daily', 'Active', true),
  ('eeeeeee5-eeee-4eee-8eee-eeeeeeeeeee5', null, '22222222-2222-4222-8222-222222222222', 'Lisinopril', '20mg', 'Once daily', 'Active', true),
  ('fffffff6-ffff-4fff-8fff-fffffffffff6', null, '33333333-3333-4333-8333-333333333333', 'Vitamin D', '1000 IU', 'Once daily', 'Completed', true)
on conflict (id) do nothing;

insert into public.lab_results (id, owner_id, patient_id, test_name, result_value, unit, observed_at, status, is_demo)
values
  ('11111110-aaaa-4aaa-8aaa-aaaaaaaaaaa1', null, '11111111-1111-4111-8111-111111111111', 'HbA1c', '6.8', '%', '2026-03-10T08:00:00Z', 'Abnormal', true),
  ('22222220-bbbb-4bbb-8bbb-bbbbbbbbbbb2', null, '22222222-2222-4222-8222-222222222222', 'LDL Cholesterol', '96', 'mg/dL', '2026-03-09T08:00:00Z', 'Normal', true),
  ('33333330-cccc-4ccc-8ccc-ccccccccccc3', null, '33333333-3333-4333-8333-333333333333', 'Vitamin B12', '280', 'pg/mL', '2026-03-08T08:00:00Z', 'Normal', true)
on conflict (id) do nothing;

insert into public.claims (id, owner_id, patient_id, payer, amount, claim_status, submitted_at, is_demo)
values
  ('44444440-dddd-4ddd-8ddd-ddddddddddd4', null, '11111111-1111-4111-8111-111111111111', 'Blue Cross Blue Shield', 180.00, 'Submitted', '2026-03-11T10:00:00Z', true),
  ('55555550-eeee-4eee-8eee-eeeeeeeeeee5', null, '22222222-2222-4222-8222-222222222222', 'Aetna', 220.00, 'In Review', '2026-03-11T11:00:00Z', true),
  ('66666660-ffff-4fff-8fff-fffffffffff6', null, '33333333-3333-4333-8333-333333333333', 'UnitedHealthcare', 140.00, 'Approved', '2026-03-11T12:00:00Z', true)
on conflict (id) do nothing;

insert into public.referrals (id, owner_id, patient_id, specialty, referred_to, referral_status, follow_up_date, is_demo)
values
  ('77777770-aaaa-4aaa-8aaa-aaaaaaaaaaa7', null, '11111111-1111-4111-8111-111111111111', 'Endocrinology', 'Dr. Meera Kulkarni', 'Pending', '2026-03-20', true),
  ('88888880-bbbb-4bbb-8bbb-bbbbbbbbbbb8', null, '22222222-2222-4222-8222-222222222222', 'Pulmonology', 'Dr. Rohan Iyer', 'Accepted', '2026-03-22', true),
  ('99999990-cccc-4ccc-8ccc-ccccccccccc9', null, '33333333-3333-4333-8333-333333333333', 'Dermatology', 'Dr. Lena Park', 'Completed', '2026-03-14', true)
on conflict (id) do nothing;

insert into public.inventory_items (id, owner_id, item_name, category, quantity, reorder_level, status, is_demo)
values
  ('aaaa1111-1111-4111-8111-111111111aaa', null, 'Insulin Syringes', 'Consumables', 180, 80, 'Healthy', true),
  ('bbbb2222-2222-4222-8222-222222222bbb', null, 'N95 Masks', 'PPE', 45, 60, 'Low', true),
  ('cccc3333-3333-4333-8333-333333333ccc', null, 'ECG Electrodes', 'Diagnostics', 240, 120, 'Healthy', true)
on conflict (id) do nothing;

insert into public.documents (id, owner_id, patient_id, document_name, document_type, uploaded_at, is_demo)
values
  ('dddd4444-4444-4444-8444-444444444ddd', null, '11111111-1111-4111-8111-111111111111', 'Annual Consent 2026', 'Consent Form', '2026-03-07T09:00:00Z', true),
  ('eeee5555-5555-4555-8555-555555555eee', null, '22222222-2222-4222-8222-222222222222', 'Spirometry Report', 'Clinical Report', '2026-03-06T09:00:00Z', true),
  ('ffff6666-6666-4666-8666-666666666fff', null, '33333333-3333-4333-8333-333333333333', 'Insurance Card Front', 'Insurance', '2026-03-05T09:00:00Z', true)
on conflict (id) do nothing;

insert into public.reports (id, owner_id, report_name, report_type, period_label, generated_at, is_demo)
values
  ('abcd1111-7777-4777-8777-777777777aaa', null, 'Provider Utilization Snapshot', 'Operations', 'Week 11 - 2026', '2026-03-12T18:00:00Z', true),
  ('abcd2222-8888-4888-8888-888888888bbb', null, 'Claims Acceptance Trend', 'Revenue Cycle', 'March 2026', '2026-03-12T18:10:00Z', true),
  ('abcd3333-9999-4999-8999-999999999ccc', null, 'MIPS Quality Summary', 'Compliance', 'Q1 2026', '2026-03-12T18:20:00Z', true)
on conflict (id) do nothing;

-- Additional demo dataset for fuller module coverage
insert into public.patients (id, owner_id, full_name, dob, insurance_provider, chronic_flags, is_demo)
values
  ('44444444-4444-4444-8444-444444444444', null, 'Liam Brooks', '1984-09-17', 'Cigna', '{Hyperlipidemia}', true),
  ('55555555-5555-4555-8555-555555555555', null, 'Emma Flores', '1990-04-29', 'Humana', '{Migraine}', true),
  ('66666666-6666-4666-8666-666666666666', null, 'Mason Reed', '1976-12-11', 'Kaiser Permanente', '{COPD}', true),
  ('77777777-7777-4777-8777-777777777777', null, 'Ava Singh', '1995-02-08', 'Blue Shield', '{Thyroid Disorder}', true)
on conflict (id) do nothing;

insert into public.appointments (id, owner_id, patient_id, provider_name, appointment_at, status, reason, is_demo)
values
  ('aaaaaaa7-aaaa-4aaa-8aaa-aaaaaaaaaaa7', null, '44444444-4444-4444-8444-444444444444', 'Dr. Nina Patel', '2026-03-18T11:00:00Z', 'Scheduled', 'Lipid panel follow-up', true),
  ('bbbbbbb8-bbbb-4bbb-8bbb-bbbbbbbbbbb8', null, '55555555-5555-4555-8555-555555555555', 'Dr. Marco Ellis', '2026-03-18T15:30:00Z', 'Completed', 'Migraine management review', true),
  ('ccccccc9-cccc-4ccc-8ccc-ccccccccccc9', null, '66666666-6666-4666-8666-666666666666', 'Dr. Sara Quinn', '2026-03-19T09:45:00Z', 'Checked-In', 'Pulmonary assessment', true),
  ('ddddddd0-dddd-4ddd-8ddd-ddddddddddd0', null, '77777777-7777-4777-8777-777777777777', 'Dr. Jonah Clark', '2026-03-19T13:00:00Z', 'Cancelled', 'Thyroid medication adjustment', true)
on conflict (id) do nothing;

insert into public.prescriptions (id, owner_id, patient_id, medication, dosage, frequency, status, is_demo)
values
  ('11111117-7777-4777-8777-777777777117', null, '44444444-4444-4444-8444-444444444444', 'Atorvastatin', '40mg', 'Once daily', 'Active', true),
  ('22222228-8888-4888-8888-888888888228', null, '55555555-5555-4555-8555-555555555555', 'Sumatriptan', '50mg', 'As needed', 'Active', true),
  ('33333339-9999-4999-8999-999999999339', null, '66666666-6666-4666-8666-666666666666', 'Tiotropium', '18mcg', 'Once daily', 'Paused', true),
  ('44444440-0000-4000-8000-000000000440', null, '77777777-7777-4777-8777-777777777777', 'Levothyroxine', '75mcg', 'Once daily', 'Active', true)
on conflict (id) do nothing;

insert into public.lab_results (id, owner_id, patient_id, test_name, result_value, unit, observed_at, status, is_demo)
values
  ('44444441-aaaa-4aaa-8aaa-aaaaaaaaaa41', null, '44444444-4444-4444-8444-444444444444', 'Triglycerides', '210', 'mg/dL', '2026-03-09T08:30:00Z', 'Abnormal', true),
  ('55555552-bbbb-4bbb-8bbb-bbbbbbbbbb52', null, '55555555-5555-4555-8555-555555555555', 'TSH', '2.4', 'mIU/L', '2026-03-09T09:00:00Z', 'Normal', true),
  ('66666663-cccc-4ccc-8ccc-cccccccccc63', null, '66666666-6666-4666-8666-666666666666', 'FEV1', '58', '%', '2026-03-08T10:00:00Z', 'Critical', true),
  ('77777774-dddd-4ddd-8ddd-dddddddddd74', null, '77777777-7777-4777-8777-777777777777', 'Free T4', '1.3', 'ng/dL', '2026-03-08T11:00:00Z', 'Normal', true)
on conflict (id) do nothing;

insert into public.claims (id, owner_id, patient_id, payer, amount, claim_status, submitted_at, is_demo)
values
  ('10101010-aaaa-4aaa-8aaa-aaaaaaaa1010', null, '44444444-4444-4444-8444-444444444444', 'Cigna', 260.00, 'Denied', '2026-03-11T13:00:00Z', true),
  ('20202020-bbbb-4bbb-8bbb-bbbbbbbb2020', null, '55555555-5555-4555-8555-555555555555', 'Humana', 175.00, 'Submitted', '2026-03-11T14:00:00Z', true),
  ('30303030-cccc-4ccc-8ccc-cccccccc3030', null, '66666666-6666-4666-8666-666666666666', 'Kaiser Permanente', 320.00, 'In Review', '2026-03-11T15:00:00Z', true),
  ('40404040-dddd-4ddd-8ddd-dddddddd4040', null, '77777777-7777-4777-8777-777777777777', 'Blue Shield', 145.00, 'Approved', '2026-03-11T16:00:00Z', true)
on conflict (id) do nothing;

insert into public.referrals (id, owner_id, patient_id, specialty, referred_to, referral_status, follow_up_date, is_demo)
values
  ('12121212-aaaa-4aaa-8aaa-aaaaaaaa1212', null, '44444444-4444-4444-8444-444444444444', 'Cardiology', 'Dr. Isha Menon', 'Accepted', '2026-03-25', true),
  ('23232323-bbbb-4bbb-8bbb-bbbbbbbb2323', null, '55555555-5555-4555-8555-555555555555', 'Neurology', 'Dr. Aaron Bell', 'Pending', '2026-03-26', true),
  ('34343434-cccc-4ccc-8ccc-cccccccc3434', null, '66666666-6666-4666-8666-666666666666', 'Pulmonology', 'Dr. Karen Wu', 'Accepted', '2026-03-27', true),
  ('45454545-dddd-4ddd-8ddd-dddddddd4545', null, '77777777-7777-4777-8777-777777777777', 'Endocrinology', 'Dr. Vivek Rao', 'Completed', '2026-03-21', true)
on conflict (id) do nothing;

insert into public.inventory_items (id, owner_id, item_name, category, quantity, reorder_level, status, is_demo)
values
  ('dddd7777-7777-4777-8777-777777777ddd', null, 'Blood Glucose Strips', 'Consumables', 95, 70, 'Healthy', true),
  ('eeee8888-8888-4888-8888-888888888eee', null, 'Nebulizer Kits', 'Respiratory', 24, 40, 'Low', true),
  ('ffff9999-9999-4999-8999-999999999fff', null, 'Thyroid Test Reagents', 'Lab Supplies', 12, 25, 'Critical', true),
  ('1111aaaa-aaaa-4aaa-8aaa-aaaaaaaa1111', null, 'Exam Gloves', 'PPE', 310, 140, 'Healthy', true)
on conflict (id) do nothing;

insert into public.documents (id, owner_id, patient_id, document_name, document_type, uploaded_at, is_demo)
values
  ('1212aaaa-aaaa-4aaa-8aaa-aaaaaaaa1212', null, '44444444-4444-4444-8444-444444444444', 'Cardiology Referral Note', 'Referral', '2026-03-07T10:30:00Z', true),
  ('2323bbbb-bbbb-4bbb-8bbb-bbbbbbbb2323', null, '55555555-5555-4555-8555-555555555555', 'Neurology Intake Form', 'Intake', '2026-03-06T10:45:00Z', true),
  ('3434cccc-cccc-4ccc-8ccc-cccccccc3434', null, '66666666-6666-4666-8666-666666666666', 'Pulmonary Function Scan', 'Imaging', '2026-03-05T11:10:00Z', true),
  ('4545dddd-dddd-4ddd-8ddd-dddddddd4545', null, '77777777-7777-4777-8777-777777777777', 'Thyroid Antibody Panel', 'Lab Report', '2026-03-05T11:30:00Z', true)
on conflict (id) do nothing;

insert into public.reports (id, owner_id, report_name, report_type, period_label, generated_at, is_demo)
values
  ('5656aaaa-aaaa-4aaa-8aaa-aaaaaaaa5656', null, 'Appointment Throughput', 'Operations', 'Week 12 - 2026', '2026-03-12T18:30:00Z', true),
  ('6767bbbb-bbbb-4bbb-8bbb-bbbbbbbb6767', null, 'Inventory Risk Index', 'Supply Chain', 'March 2026', '2026-03-12T18:40:00Z', true),
  ('7878cccc-cccc-4ccc-8ccc-cccccccc7878', null, 'Referral Completion Snapshot', 'Care Coordination', 'Q1 2026', '2026-03-12T18:50:00Z', true),
  ('8989dddd-dddd-4ddd-8ddd-dddddddd8989', null, 'Clinical Quality Variance', 'Quality', 'Q1 2026', '2026-03-12T19:00:00Z', true)
on conflict (id) do nothing;
