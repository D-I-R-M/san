import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Award, Calendar, Droplet, Download, CheckCircle, FileText, X } from "lucide-react";

export default function DonationHistory() {
  const { user } = useAuth();
  const [activeCert, setActiveCert] = useState(null);

  const history = [
    {
      id: "DON-1029",
      date: "2024-04-10",
      center: "Nashik Red Cross Blood Centre",
      units: 1,
      component: "Whole Blood (350ml)",
      certificateNo: "CERT-2024-8910",
      recipientCondition: "Emergency Obstetric Surgery",
      verified: true,
    },
    {
      id: "DON-0941",
      date: "2023-12-15",
      center: "Civil District Hospital Blood Bank",
      units: 1,
      component: "Whole Blood (350ml)",
      certificateNo: "CERT-2023-6421",
      recipientCondition: "Trauma & Road Accident Care",
      verified: true,
    },
    {
      id: "DON-0812",
      date: "2023-08-05",
      center: "Jeevan Jyoti Voluntary Blood Bank",
      units: 1,
      component: "Whole Blood (350ml)",
      certificateNo: "CERT-2023-4129",
      recipientCondition: "Pediatric Thalassemia Support",
      verified: true,
    },
    {
      id: "DON-0684",
      date: "2023-04-01",
      center: "Nashik Red Cross Blood Centre",
      units: 1,
      component: "Whole Blood (350ml)",
      certificateNo: "CERT-2023-1102",
      recipientCondition: "Cardiac Surgery Unit",
      verified: true,
    },
  ];

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "900px" }}>
        <div className="section-header">
          <span className="section-subtitle">Impact Journey</span>
          <h1 className="section-title">My Donation History</h1>
          <p className="section-desc">
            An audited timeline of your voluntary contributions and official certificates of appreciation.
          </p>
        </div>

        <div className="card" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Donation ID</th>
                  <th>Date</th>
                  <th>Transfusion Center</th>
                  <th>Component</th>
                  <th>Status</th>
                  <th>Certificate</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td><strong>{h.id}</strong></td>
                    <td>{h.date}</td>
                    <td>{h.center}</td>
                    <td>{h.component}</td>
                    <td>
                      <span className="badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <CheckCircle size={12} /> Verified Transfused
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setActiveCert(h)}
                        className="btn btn-outline btn-sm"
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <Award size={14} color="var(--primary)" /> Certificate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Certificate Modal Preview */}
        {activeCert && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}>
            <div style={{
              backgroundColor: "#ffffff",
              borderRadius: "var(--radius-lg)",
              maxWidth: "640px",
              width: "100%",
              padding: "2.5rem",
              position: "relative",
              border: "8px double #C9182B",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
            }}>
              <button
                onClick={() => setActiveCert(null)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  background: "none",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                <X size={24} color="#64748B" />
              </button>

              <div style={{ textAlign: "center" }}>
                <div style={{ color: "var(--primary)", marginBottom: "0.5rem" }}>
                  <Award size={54} />
                </div>
                <div style={{ textTransform: "uppercase", letterSpacing: "2px", fontSize: "0.85rem", fontWeight: 800, color: "var(--primary)" }}>
                  Certificate of Appreciation
                </div>
                <h2 style={{ fontSize: "1.8rem", color: "var(--secondary)", margin: "0.75rem 0" }}>
                  Proud Life Saver
                </h2>
                <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "1.5rem" }}>
                  This certificate is proudly awarded to
                </p>

                <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--secondary)", borderBottom: "2px solid var(--border-color)", paddingBottom: "0.5rem", display: "inline-block", minWidth: "260px" }}>
                  {user?.name || "Rahul Sharma"}
                </div>

                <p style={{ fontSize: "0.925rem", color: "var(--text-main)", lineHeight: 1.6, marginTop: "1.25rem" }}>
                  for voluntary blood donation on <strong>{activeCert.date}</strong> at <strong>{activeCert.center}</strong>. Your selfless contribution has helped save a human life.
                </p>

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "2.5rem", paddingTop: "1rem", borderTop: "1px dashed #CBD5E1", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  <div>Cert ID: {activeCert.certificateNo}</div>
                  <div>BloodCare Medical Director</div>
                </div>

                <div style={{ marginTop: "1.75rem" }}>
                  <button onClick={() => window.print()} className="btn btn-primary btn-sm">
                    <Download size={16} /> Print / Save Certificate
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
