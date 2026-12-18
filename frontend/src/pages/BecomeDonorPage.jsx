import React from "react";
import { Link } from "react-router-dom";
import { Heart, Bell, ShieldCheck, Award, ArrowRight, CheckCircle2 } from "lucide-react";

export default function BecomeDonorPage() {
  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "880px" }}>
        <div className="section-header">
          <span className="section-subtitle">Join the Lifeline</span>
          <h1 className="section-title">Become a Voluntary Blood Donor</h1>
          <p className="section-desc">
            Your single decision to register today could mean the difference between life and death for a trauma victim, cancer fighter, or newborn tomorrow.
          </p>
        </div>

        <div className="card" style={{ padding: "2.5rem", marginBottom: "3rem", background: "linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%)", border: "1px solid var(--primary-subtle)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "2rem", alignItems: "center" }} className="donor-card-grid">
            <div>
              <h2 style={{ fontSize: "1.6rem", color: "var(--secondary)", marginBottom: "1rem" }}>
                What Happens When You Join?
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.95rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <CheckCircle2 size={20} color="var(--success)" />
                  <span>Receive emergency notifications when someone nearby matches your blood group.</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <CheckCircle2 size={20} color="var(--success)" />
                  <span>Turn your availability status ON or OFF at any time with a single tap.</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <CheckCircle2 size={20} color="var(--success)" />
                  <span>Maintain an immutable record of all your donations and earned certificates.</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <CheckCircle2 size={20} color="var(--success)" />
                  <span>Your personal contact number is never made public without your direct permission.</span>
                </div>
              </div>

              <div style={{ marginTop: "2rem" }}>
                <Link to="/register-donor" className="btn btn-primary btn-lg">
                  Complete Donor Registration <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            <div style={{ textAlign: "center", backgroundColor: "#ffffff", padding: "2rem", borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-md)" }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--primary)" }}>
                3 Lives
              </div>
              <div style={{ fontWeight: 600, color: "var(--secondary)", marginTop: "4px" }}>
                Saved per donation
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "1rem" }}>
                Over 12,000 units are required daily across state trauma centers. Be part of the solution.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .donor-card-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
