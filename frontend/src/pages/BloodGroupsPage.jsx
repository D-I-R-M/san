import React from "react";
import CompatibilityMatrix from "../components/CompatibilityMatrix";
import { Droplet, Info, ShieldCheck, Heart } from "lucide-react";

export default function BloodGroupsPage() {
  const distributionData = [
    { group: "O+", percentage: "38%", rarity: "Most Common", role: "Essential for emergency trauma & ER" },
    { group: "A+", percentage: "34%", rarity: "Common", role: "High demand in surgical suites" },
    { group: "B+", percentage: "10%", rarity: "Moderately Common", role: "Crucial for chronic transfusions" },
    { group: "AB+", percentage: "4%", rarity: "Rare", role: "Universal Red Cell Recipient" },
    { group: "O-", percentage: "7%", rarity: "Rare", role: "Universal Red Cell Donor (Critical in ambulances)" },
    { group: "A-", percentage: "6%", rarity: "Rare", role: "Used for A & AB negative patients" },
    { group: "B-", percentage: "2%", rarity: "Very Rare", role: "Specialized pediatric transfusion stock" },
    { group: "AB-", percentage: "1%", rarity: "Rarest (< 1%)", role: "Universal Plasma Donor" },
  ];

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Hematology Fundamentals</span>
          <h1 className="section-title">Blood Groups &amp; Compatibility</h1>
          <p className="section-desc">
            Learn about ABO grouping, Rhesus (Rh) factor dynamics, and how biological compatibility determines transfusion safety.
          </p>
        </div>

        {/* Compatibility Matrix Interactive Visualizer */}
        <div style={{ marginBottom: "3rem" }}>
          <CompatibilityMatrix />
        </div>

        {/* Population Distribution Table */}
        <div className="card" style={{ padding: "2rem", marginBottom: "3rem" }}>
          <h2 style={{ fontSize: "1.35rem", marginBottom: "1.25rem", color: "var(--secondary)" }}>
            Blood Group Distribution &amp; Clinical Roles
          </h2>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Population Prevalence</th>
                  <th>Rarity Status</th>
                  <th>Clinical Hospital Significance</th>
                </tr>
              </thead>
              <tbody>
                {distributionData.map((d) => (
                  <tr key={d.group}>
                    <td><span className="blood-badge">{d.group}</span></td>
                    <td><strong>{d.percentage}</strong></td>
                    <td>
                      <span className={`badge ${d.percentage.startsWith("3") ? "badge-info" : d.rarity.includes("Rare") ? "badge-warning" : "badge-neutral"}`}>
                        {d.rarity}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{d.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ABO and Rh Factor Explanatory Cards */}
        <div className="grid-2">
          <div className="card">
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.75rem", color: "var(--secondary)" }}>
              The ABO Blood Group System
            </h3>
            <p style={{ fontSize: "0.925rem", lineHeight: 1.6, color: "var(--text-muted)" }}>
              Discovered by Karl Landsteiner in 1901, blood types are categorized based on the presence or absence of specific protein antigens (A and B) on the surface of red blood cells and antibodies in the plasma. Receiving mismatched antigens triggers immune agglutination.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.75rem", color: "var(--secondary)" }}>
              The Rh (Rhesus) Factor (+ / -)
            </h3>
            <p style={{ fontSize: "0.925rem", lineHeight: 1.6, color: "var(--text-muted)" }}>
              The Rh factor refers to the presence of the D antigen. People who have it are Rh-positive (+), and those who lack it are Rh-negative (-). An Rh-negative patient must only receive Rh-negative blood to prevent anti-D antibody sensitization.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
