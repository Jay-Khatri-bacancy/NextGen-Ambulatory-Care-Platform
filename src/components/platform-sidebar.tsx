import Link from "next/link";

export type PortalView =
  | "dashboard"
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

type SidebarProps = {
  active: PortalView;
  userEmail?: string;
};

const mainNav: Array<{ label: string; view: PortalView }> = [
  { label: "Dashboard", view: "dashboard" },
  { label: "Patients", view: "patients" },
  { label: "Appointments", view: "appointments" },
  { label: "Prescriptions", view: "prescriptions" },
  { label: "Lab Results", view: "labs" },
  { label: "Claims", view: "claims" },
  { label: "Referrals", view: "referrals" },
  { label: "Inventory", view: "inventory" },
  { label: "Documents", view: "documents" },
  { label: "Reports", view: "reports" },
  { label: "Blueprint", view: "blueprint" },
];

export default function PlatformSidebar({ active, userEmail }: SidebarProps) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <p className="admin-brand-mark">Greenway Style</p>
        <h2>CareFlow Admin</h2>
        <p>Ambulatory Operations Console</p>
      </div>

      <nav className="admin-nav-block">
        <p className="admin-nav-title">Portal Menu</p>
        {mainNav.map((item) => (
          <Link
            key={item.view}
            href={`/portal?view=${item.view}`}
            className={`admin-nav-link ${active === item.view ? "active" : ""}`}
          >
            <span className="dot" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="admin-session">
        <p className="admin-nav-title">Signed In</p>
        <p>{userEmail ?? "No active user"}</p>
      </div>
    </aside>
  );
}
