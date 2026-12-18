import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Activity, CheckCircle, HelpCircle, ShieldPlus, ArrowRight } from "lucide-react";

export default function WhyDonatePage() {
  const myths = [
    {
      myth: "Donating blood makes you physically weak or sick.",
      fact: "Fact: Your body replaces lost fluid volume within 24-48 hours and rebuilds red blood cells within several weeks. Most healthy adults resume routine light activity immediately.",
    },
    {
      myth: "You can contract infections like HIV or Hepatitis by donating blood.",
      fact: "Fact: Absolutely false. Certified blood centers use strictly single-use, sterile, disposable needles and bags. You cannot catch any infection from donating.",
    },
    {
      myth: "I take common medicines (like birth control or blood pressure tablets), so I can never donate.",
      fact: "Fact: Having high blood pressure that is well-controlled by medication does NOT disqualify you. Only specific blood-thinners or active antibiotics cause deferral.",
    },
    {
      myth: "Giving blood is extremely painful.",
      fact: "Fact: You feel only a quick pinch for a split second during insertion. The actual collection takes just 8-10 minutes while you rest comfortably.",
    },
  ];

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Awareness & Impact</span>
          <h1 className="section-title">Why Donate Blood?</h1>
          <p className="section-desc">
            Blood cannot be manufactured in a laboratory. It can only come as a voluntary, life-saving gift from one human being to another.
          </p>
        </div>

        {/* 3 Major Donor Health Benefits */}
        <div className="grid-3" style={{ marginBottom: "3.5rem" }}>
          <div className="card card-hover">
            <div style={{ background: "var(--primary-light)", color: "var(--primary)", width: "50px", height: "50px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
              <Heart size={26} />
            </div>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Saves Up to 3 Lives</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              A single 350ml - 450ml donation of whole blood is separated into packed red cells, platelets, and plasma, benefiting three separate patients.
            </p>
          </div>

          <div className="card card-hover">
            <div style={{ background: "var(--success-bg)", color: "var(--success)", width: "50px", height: "50px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
              <Activity size={26} />
            </div>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Stimulates New Blood Cells</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              Donating triggers hematopoietic bone marrow to produce fresh, healthy red blood cells, enhancing cardiovascular efficiency and reducing harmful iron overload.
            </p>
          </div>

          <div className="card card-hover">
            <div style={{ background: "var(--info-bg)", color: "var(--info)", width: "50px", height: "50px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem" }}>
              <ShieldPlus size={26} />
            </div>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Free Vital Health Screening</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              Every donation includes a check of your hemoglobin level, blood pressure, pulse, body temperature, and confidential screening for infectious markers.
            </p>
          </div>
        </div>

        {/* Myths vs Facts Section */}
        <div className="card" style={{ padding: "2.5rem", marginBottom: "3rem" }}>
          <h2 style={{ fontSize: "1.5rem", marginBottom: "1.5rem", color: "var(--secondary)", textAlign: "center" }}>
            Common Myths vs. Scientific Facts
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {myths.map((item, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderRadius: "var(--radius-md)",
                  padding: "1.25rem",
                  border: "1px solid var(--border-color)"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--danger)", fontWeight: 700, marginBottom: "6px" }}>
                  <HelpCircle size={18} />
                  <span>Myth: "{item.myth}"</span>
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", color: "var(--success)", fontSize: "0.95rem" }}>
                  <CheckCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span style={{ color: "var(--text-main)" }}>{item.fact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Bar */}
        <div style={{ textAlign: "center" }}>
          <Link to="/register-donor" className="btn btn-primary btn-lg">
            Register as a Life Saver Today <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
