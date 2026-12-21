import React from "react";
import { Download, Printer, TrendingUp, BarChart2, CheckCircle2, ShieldCheck } from "lucide-react";
import AiInsightsCard from "../../components/ai/AiInsightsCard";

export default function SystemReports() {
  const monthlyTrends = [
    { month: "January", donations: 380, unitsIssued: 350, fulfillmentRate: "97%" },
    { month: "February", donations: 410, unitsIssued: 395, fulfillmentRate: "98%" },
    { month: "March", donations: 450, unitsIssued: 420, fulfillmentRate: "99%" },
    { month: "April", donations: 490, unitsIssued: 480, fulfillmentRate: "98%" },
    { month: "May", donations: 520, unitsIssued: 510, fulfillmentRate: "99%" },
    { month: "June", donations: 540, unitsIssued: 535, fulfillmentRate: "99%" },
  ];

  const bloodGroupDeficit = [
    { group: "O-", demandRate: "Very High", available: 12, status: "Critical Shortage" },
    { group: "B-", demandRate: "High", available: 9, status: "Critical Shortage" },
    { group: "AB-", demandRate: "Moderate", available: 6, status: "Low Stock" },
    { group: "A-", demandRate: "High", available: 18, status: "Sufficient" },
    { group: "O+", demandRate: "Extremely High", available: 112, status: "Healthy Reserve" },
    { group: "A+", demandRate: "High", available: 95, status: "Healthy Reserve" },
  ];

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "960px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <span className="section-subtitle">Analytical Intelligence</span>
            <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>System Transfusion Reports</h1>
          </div>
          <button onClick={() => window.print()} className="btn btn-primary">
            <Printer size={16} /> Print / Export Official Report
          </button>
        </div>

        {/* 3 Overview Highlights */}
        <div className="grid-3" style={{ marginBottom: "2.5rem" }}>
          <div className="card">
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>Fulfillment Success</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--success)", margin: "4px 0" }}>98.6%</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Across 2,400+ clinical requests</div>
          </div>
          <div className="card">
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>Average Dispatch Time</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)", margin: "4px 0" }}>14 Mins</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Emergency matching to reservation</div>
          </div>
          <div className="card">
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>Active Volunteer Donors</div>
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--secondary)", margin: "4px 0" }}>2,450</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Ready on-call across 12 sectors</div>
          </div>
        </div>

        {/* AI briefing from live data */}
        <AiInsightsCard />

        {/* Table 1: Monthly Trends */}
        <div className="card" style={{ padding: "1.75rem", marginBottom: "2.5rem" }}>
          <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)", marginBottom: "1rem" }}>
            Monthly Donation &amp; Fulfillment Volume
          </h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Units Collected</th>
                  <th>Units Dispatched</th>
                  <th>Fulfillment Rate</th>
                </tr>
              </thead>
              <tbody>
                {monthlyTrends.map((t) => (
                  <tr key={t.month}>
                    <td><strong>{t.month}</strong></td>
                    <td>{t.donations} Units</td>
                    <td>{t.unitsIssued} Units</td>
                    <td><span className="badge badge-success">{t.fulfillmentRate}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Blood Deficit Analysis */}
        <div className="card" style={{ padding: "1.75rem" }}>
          <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)", marginBottom: "1rem" }}>
            Blood Group Deficit &amp; Vulnerability Matrix
          </h2>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Clinical Demand Level</th>
                  <th>Current Network Units</th>
                  <th>Supply Vulnerability</th>
                </tr>
              </thead>
              <tbody>
                {bloodGroupDeficit.map((d) => (
                  <tr key={d.group}>
                    <td><span className="blood-badge">{d.group}</span></td>
                    <td>{d.demandRate}</td>
                    <td><strong>{d.available} Units</strong></td>
                    <td>
                      <span className={`badge ${d.status.includes("Critical") ? "badge-danger" : d.status.includes("Low") ? "badge-warning" : "badge-success"}`}>
                        {d.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
