import Link from "next/link";

const coreFeatures = [
  "Electronic Health Records",
  "Patient Scheduling",
  "Practice Management Dashboard",
  "Clinical Documentation",
  "Prescription Management",
  "Billing & Claims Processing",
];

const advancedFeatures = [
  "AI-Powered Clinical Documentation",
  "Predictive Analytics for Patient Risk",
  "Real-Time Interoperability Hub",
  "Telehealth Integration Platform",
  "Automated Prior Authorization",
  "Advanced Revenue Cycle Analytics",
];

const experienceCards = [
  {
    tag: "Patient Experience",
    title: "Simple intake, faster communication",
    desc: "Reduce waiting room friction with guided intake and clear follow-up communication.",
    points: ["Digital intake forms", "Appointment reminders", "Secure messaging"],
  },
  {
    tag: "Clinical Experience",
    title: "Documentation and decision support in one flow",
    desc: "Help clinicians complete encounters quickly with structured notes and contextual guidance.",
    points: ["Smart charting", "Clinical prompts", "Care-plan consistency"],
  },
  {
    tag: "Operations Experience",
    title: "Scheduling, claims, and reporting aligned",
    desc: "Give leadership a real-time view of throughput, denials, and operational health.",
    points: ["Capacity visibility", "Claims quality", "Performance dashboards"],
  },
];

export default function Home() {
  return (
    <main className="shell bp-page space-y-6">
      <header className="bp-topbar">
        <div className="bp-brand">
          <span className="bp-brand-dot" />
          <div>
            <p>NextGen Ambulatory Care Platform</p>
            <span>Clinical Operations & Care Delivery</span>
          </div>
        </div>

        <div className="bp-top-actions">
          <Link href="/auth/login" className="btn-secondary">Login</Link>
          <Link href="/auth/signup" className="btn-primary">Sign Up</Link>
        </div>
      </header>

      <section className="bp-hero">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <p className="bp-kicker">Blueprint Aligned Experience</p>
        <h1>Reinvent ambulatory workflows with one connected platform.</h1>
        <p>
          Built for mid-size practices to streamline patient care, reduce administrative burden, and improve financial
          performance with AI-enabled operations.
        </p>
      </section>

      <section className="section-card section-pad">
        <div className="bp-section-head">
          <h2>Core Features (MVP Focus)</h2>
          <span>Must-have capabilities for launch</span>
        </div>
        <div className="bp-card-grid mt-4">
          {coreFeatures.map((item, i) => (
            <article key={item} className={`bp-card hover-lift delay-${(i % 3) + 1}`}>
              <p className="bp-card-index">0{i + 1}</p>
              <h3>{item}</h3>
              <p>Operationally ready module designed for daily practice workflows.</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-card section-pad">
        <div className="bp-section-head">
          <h2>Advanced Differentiators</h2>
          <span>High-impact roadmap features</span>
        </div>
        <div className="bp-card-grid mt-4">
          {advancedFeatures.map((item, i) => (
            <article key={item} className={`bp-card bp-card-alt hover-lift delay-${(i % 3) + 1}`}>
              <p className="bp-card-index">A{i + 1}</p>
              <h3>{item}</h3>
              <p>Designed to improve provider efficiency and patient outcomes at scale.</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bp-showcase">
        {experienceCards.map((card) => (
          <article key={card.tag} className="bp-showcase-card">
            <p>{card.tag}</p>
            <h3>{card.title}</h3>
            <span>{card.desc}</span>
            <div className="bp-showcase-list">
              {card.points.map((point) => (
                <i key={point}>{point}</i>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
