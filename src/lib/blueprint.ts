export type FeatureItem = {
  id: number;
  name: string;
  description: string;
  priority: "must-have" | "important" | "innovative" | "nice-to-have";
  complexity: "low" | "medium" | "high";
};

export const coreFeatures: FeatureItem[] = [
  { id: 1, name: "Electronic Health Records (EHR)", description: "Comprehensive patient record management with structured data entry and history tracking.", priority: "must-have", complexity: "high" },
  { id: 2, name: "Patient Scheduling", description: "Appointment booking, rescheduling, cancellation and reminders.", priority: "must-have", complexity: "medium" },
  { id: 3, name: "Practice Management Dashboard", description: "Operations visibility for patient flow, staff schedules, and KPIs.", priority: "must-have", complexity: "medium" },
  { id: 4, name: "Patient Registration", description: "Digital intake, insurance verification and consent management.", priority: "must-have", complexity: "medium" },
  { id: 5, name: "Clinical Documentation", description: "SOAP/progress notes with templates and voice capture readiness.", priority: "must-have", complexity: "high" },
  { id: 6, name: "Prescription Management", description: "E-prescribing with interaction checks and formulary support.", priority: "must-have", complexity: "high" },
  { id: 7, name: "Lab Integration", description: "Order tests and attach results directly to records.", priority: "must-have", complexity: "high" },
  { id: 8, name: "Billing and Claims", description: "Claims submission, payment tracking and denial workflows.", priority: "must-have", complexity: "high" },
  { id: 9, name: "Patient Portal", description: "Patient access to records, results, appointments and messaging.", priority: "must-have", complexity: "medium" },
  { id: 10, name: "Inventory Management", description: "Supplies and medication stock tracking with reorder alerts.", priority: "important", complexity: "medium" },
  { id: 11, name: "Staff Role Management", description: "Role-based access, workflow assignment and audit trails.", priority: "must-have", complexity: "medium" },
  { id: 12, name: "Insurance Verification", description: "Eligibility checks and benefits verification.", priority: "important", complexity: "medium" },
  { id: 13, name: "Reporting and Analytics", description: "Clinical quality, financial and productivity reporting.", priority: "must-have", complexity: "medium" },
  { id: 14, name: "Document Management", description: "OCR-ready scanning, storage and document indexing.", priority: "important", complexity: "medium" },
  { id: 15, name: "HIPAA Compliance Tools", description: "Encryption, access logging, breach detection and compliance output.", priority: "must-have", complexity: "high" },
  { id: 16, name: "Mobile Application", description: "Provider mobile access for records, messaging and lightweight charting.", priority: "important", complexity: "medium" },
  { id: 17, name: "Referral Management", description: "Specialist referral workflows and follow-up coordination.", priority: "important", complexity: "medium" },
  { id: 18, name: "Automated Appointment Reminders", description: "SMS/email/call reminders with timing controls.", priority: "important", complexity: "low" },
  { id: 19, name: "Chart Review Tools", description: "Fast review flows for QA and audit checks.", priority: "important", complexity: "medium" },
  { id: 20, name: "Clinical Decision Support", description: "Evidence-based recommendations and interaction guidance.", priority: "important", complexity: "high" },
  { id: 21, name: "Patient Communication Hub", description: "Secure messaging, care instructions and education content delivery.", priority: "important", complexity: "medium" },
  { id: 22, name: "Quality Metrics Tracking", description: "HEDIS/MIPS measure capture and automated reporting.", priority: "must-have", complexity: "high" },
  { id: 23, name: "Backup and Disaster Recovery", description: "Automated backups, redundancy and business continuity controls.", priority: "must-have", complexity: "high" },
];

export const advancedFeatures: FeatureItem[] = [
  { id: 1, name: "AI Clinical Documentation", description: "NLP note generation from visit conversation context.", priority: "innovative", complexity: "high" },
  { id: 2, name: "Predictive Risk Analytics", description: "Risk scoring for chronic patients and proactive interventions.", priority: "innovative", complexity: "high" },
  { id: 3, name: "Intelligent Scheduling Optimization", description: "AI scheduling for utilization and wait-time reduction.", priority: "important", complexity: "high" },
  { id: 4, name: "Real-Time Interoperability Hub", description: "FHIR exchange with labs/hospitals and partner systems.", priority: "important", complexity: "high" },
  { id: 5, name: "Voice-Activated Workflows", description: "Voice navigation and structured command execution.", priority: "innovative", complexity: "high" },
  { id: 6, name: "Telehealth Integration", description: "Virtual care sessions tied to charting and orders.", priority: "important", complexity: "high" },
  { id: 7, name: "Automated Prior Authorization", description: "Workflow automation for payer prior auth requests.", priority: "important", complexity: "high" },
  { id: 8, name: "Dynamic Care Pathways", description: "Patient-specific treatment paths based on outcomes.", priority: "innovative", complexity: "high" },
  { id: 9, name: "Population Health Management", description: "Cohort-level disease management and interventions.", priority: "important", complexity: "high" },
  { id: 10, name: "Blockchain Patient Identity", description: "Portable identity for stronger trust and interoperability.", priority: "innovative", complexity: "high" },
  { id: 11, name: "AR/VR Clinical Training", description: "Immersive staff training programs.", priority: "nice-to-have", complexity: "high" },
  { id: 12, name: "IoT Device Integration", description: "Wearable and device telemetry ingest for continuous care.", priority: "innovative", complexity: "high" },
  { id: 13, name: "Advanced Revenue Cycle Analytics", description: "Denial predictions and optimization signals.", priority: "important", complexity: "high" },
  { id: 14, name: "Multilingual AI Translation", description: "Real-time multilingual support for care communications.", priority: "important", complexity: "medium" },
  { id: 15, name: "Genomic Data Integration", description: "Genetics-informed recommendations for personalized care.", priority: "innovative", complexity: "high" },
];

export const innovativeIdeas = [
  "AI symptom checker for patient pre-triage",
  "Blockchain-based cross-state medical credential verification",
  "AR overlays for guided procedures and vitals awareness",
  "Predictive staffing algorithm for dynamic schedule balancing",
  "Digital therapeutic prescriptions linked to care plans",
  "Real-time insurance friction detection and payer routing",
];

export const entities = [
  "Patient", "Provider", "Appointment", "MedicalRecord", "Prescription", "LabResult", "Insurance", "Claim", "Payment", "Diagnosis",
  "Treatment", "Allergy", "Medication", "Vitals", "Document", "Referral", "ClinicalNote", "BillingCode", "Facility", "Staff",
  "Schedule", "Inventory", "AuditLog", "Consent", "CareTeam",
];

export const apiGroups = [
  "/auth", "/patients", "/providers", "/appointments", "/medical-records", "/prescriptions", "/lab-results", "/billing", "/claims",
  "/insurance", "/documents", "/referrals", "/inventory", "/reports", "/integrations", "/notifications", "/audit", "/admin",
  "/telehealth", "/analytics",
];

export const stackRecommendation = {
  frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "React Query", "Framer Motion"],
  backend: ["Node.js", "Express", "Python", "FastAPI", "GraphQL", "Socket.io"],
  database: ["PostgreSQL", "Redis", "Elasticsearch", "TimescaleDB"],
  infra: ["AWS", "Docker", "Kubernetes", "Terraform", "Cloudflare", "Lambda"],
  integrations: ["FHIR APIs", "Twilio", "Stripe", "Surescripts", "Google Cloud Healthcare API", "AWS HealthLake"],
};

export const monetization = [
  "Per-provider subscription: $150-$400/provider/month",
  "Claims processing fee: 2-3% per claim",
  "Implementation packages: $10k-$50k",
  "Training and certification plans",
  "Premium AI module add-ons",
  "Integration marketplace revenue share",
  "Analytics and benchmarking subscriptions",
  "Telehealth usage pricing",
];

export const keyMetrics = [
  "MRR per provider",
  "CAC",
  "Provider utilization",
  "Portal adoption rate",
  "Documentation time reduction",
  "Claims acceptance rate",
  "System uptime",
  "Churn",
  "NPS",
  "API response time",
  "Compliance audit success",
  "Revenue cycle days",
];
