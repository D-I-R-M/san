import React from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Stethoscope, Droplet, Coffee, HeartPulse, Check } from "lucide-react";

export default function ProcessPage() {
  const steps = [
    {
      step: 1,
      title: "Preparation & Hydration",
      time: "Before Arriving",
      desc: "Drink 500ml of water or fruit juice, eat a wholesome low-fat meal within 2-3 hours of donating, and avoid strenuous exercise.",
      icon: <Coffee size={24} />,
    },
    {
      step: 2,
      title: "Donor Registration",
      time: "5 Minutes",
      desc: "Show photo ID, provide contact details, and complete a confidential health and travel questionnaire on our digital terminal.",
      icon: <ClipboardList size={24} />,
    },
    {
      step: 3,
      title: "Health Check & Mini-Physical",
      time: "5 Minutes",
      desc: "A trained phlebotomist checks your body temperature, pulse, blood pressure, and performs a quick fingerstick drop to verify hemoglobin >= 12.5 g/dL.",
      icon: <Stethoscope size={24} />,
    },
    {
      step: 4,
      title: "Blood Donation",
      time: "8 - 10 Minutes",
      desc: "You relax comfortably in a reclining chair. A sterile, single-use kit draws approximately 350ml - 450ml of whole blood smoothly.",
      icon: <Droplet size={24} />,
    },
    {
      step: 5,
      title: "Rest & Refreshments",
      time: "10 - 15 Minutes",
      desc: "Enjoy fruit juice and light snacks in the observation lounge while your fluid balance stabilizes. Collect your donor badge and certificate!",
      icon: <HeartPulse size={24} />,
    },
  ];

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "860px" }}>
        <div className="section-header">
          <span className="section-subtitle">Step-by-Step Guide</span>
          <h1 className="section-title">The Blood Donation Journey</h1>
          <p className="section-desc">
            What to expect from the moment you arrive at the donor center to the time you leave. The entire process takes under 45 minutes.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", marginBottom: "3rem" }}>
          {steps.map((s) => (
            <div
              key={s.step}
              className="card card-hover"
              style={{
                display: "flex",
                gap: "1.5rem",
                alignItems: "flex-start",
                padding: "1.75rem",
              }}
            >
              <div
                style={{
                  background: "var(--primary-light)",
                  color: "var(--primary)",
                  width: "56px",
                  height: "56px",
                  borderRadius: "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {s.icon}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <h3 style={{ fontSize: "1.2rem", color: "var(--secondary)" }}>
                    Step {s.step}: {s.title}
                  </h3>
                  <span className="badge badge-info">{s.time}</span>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: 1.6 }}>
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Pre & Post Care Tips */}
        <div className="grid-2" style={{ marginBottom: "2.5rem" }}>
          <div className="card" style={{ borderLeft: "4px solid var(--info)" }}>
            <h4 style={{ color: "var(--info)", marginBottom: "0.75rem" }}>Do's Before Donating</h4>
            <ul style={{ paddingLeft: "1.25rem", fontSize: "0.9rem", display: "flex", flexDirection: "column", gap: "6px" }}>
              <li>Drink plenty of fluids (water, lemonade, coconut water).</li>
              <li>Have a healthy breakfast or lunch rich in iron (spinach, dates, beans).</li>
              <li>Get at least 6-8 hours of restful sleep the night before.</li>
            </ul>
          </div>

          <div className="card" style={{ borderLeft: "4px solid var(--warning)" }}>
            <h4 style={{ color: "var(--warning)", marginBottom: "0.75rem" }}>Don'ts After Donating</h4>
            <ul style={{ paddingLeft: "1.25rem", fontSize: "0.9rem", display: "flex", flexDirection: "column", gap: "6px" }}>
              <li>Avoid heavy weight lifting or intense workouts for 24 hours.</li>
              <li>Do not skip meals; eat nutritious food to recharge.</li>
              <li>Avoid smoking for at least 2 hours and alcohol for 24 hours.</li>
            </ul>
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <Link to="/eligibility-checker" className="btn btn-primary btn-lg">
            Check Your Eligibility Now
          </Link>
        </div>
      </div>
    </div>
  );
}
