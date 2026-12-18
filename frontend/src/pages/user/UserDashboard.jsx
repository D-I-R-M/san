import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Droplet, Plus, Clock, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";

export default function UserDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("bds_requests") || "[]");
    if (stored.length > 0) {
      setRequests(stored);
    } else {
      setRequests([
        {
          id: "REQ-489211",
          patientName: "Aarav Sharma",
          bloodGroup: "O+",
          unitsRequired: 2,
          hospitalName: "Civil District Hospital, Nashik",
          status: "confirmed",
          urgency: "urgent",
          createdAt: "2024-09-12T10:30:00Z",
        },
      ]);
    }
  }, []);

  return (
    <div className="section-padding">
      <div className="container">
        {/* Welcome Banner */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "var(--radius-md)",
          padding: "2rem",
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.5rem"
        }}>
          <div>
            <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)", marginBottom: "4px" }}>
              Welcome back, {user?.name || "Pooja Verma"}!
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
              Patient Portal • Manage &amp; track your transfusion requests in real time
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <Link to="/request-blood" className="btn btn-primary">
              <Plus size={18} /> Request Blood
            </Link>
            <Link to="/emergency-request" className="btn btn-emergency">
              Emergency SOS
            </Link>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid-3" style={{ marginBottom: "2.5rem" }}>
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--primary-light)", color: "var(--primary)", padding: "12px", borderRadius: "10px" }}>
                <Droplet size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--secondary)", lineHeight: 1.1 }}>
                  {requests.length}
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Active Blood Requests
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--success-bg)", color: "var(--success)", padding: "12px", borderRadius: "10px" }}>
                <CheckCircle2 size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--success)", lineHeight: 1.1 }}>
                  100%
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Fulfillment Rate
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--info-bg)", color: "var(--info)", padding: "12px", borderRadius: "10px" }}>
                <Clock size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--info)", lineHeight: 1.1 }}>
                  &lt; 15m
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Average Matching Time
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Requests List */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)" }}>
              My Recent Blood Requisitions
            </h2>
            <Link to="/user/my-requests" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              View All &rarr;
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {requests.map((r) => (
              <div key={r.id} className="card card-hover" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <span className="blood-badge">{r.bloodGroup}</span>
                      <span className={`badge ${r.status === "completed" ? "badge-success" : r.status === "confirmed" ? "badge-info" : "badge-warning"}`}>
                        {r.status ? r.status.toUpperCase() : "MATCHING"}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>• ID: {r.id}</span>
                    </div>

                    <h3 style={{ fontSize: "1.1rem", color: "var(--secondary)", margin: "4px 0" }}>
                      Patient: {r.patientName} ({r.unitsRequired} Units Required)
                    </h3>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      Hospital: {r.hospitalName}
                    </div>
                  </div>

                  <Link to={`/user/track-request/${r.id}`} className="btn btn-primary btn-sm">
                    Track Live Timeline <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
