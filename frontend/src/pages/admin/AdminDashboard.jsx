import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Users, 
  Heart, 
  Building2, 
  Droplet, 
  AlertOctagon, 
  CheckCircle2, 
  FileText, 
  ArrowRight,
  TrendingUp,
  ShieldCheck
} from "lucide-react";

export default function AdminDashboard() {
  const [data, setData] = useState({
    totalUsers: "3,480",
    totalDonors: "2,450",
    totalBloodBanks: "48",
    totalUnits: "1,820",
    activeRequests: "14",
    completedRequests: "5,460",
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.stats) {
            setData(json.stats);
          }
        }
      } catch (err) {
        // Fallback demo values retained
      }
    };
    fetchStats();
  }, []);

  const stats = [
    { title: "Total Registered Users", value: data.totalUsers, icon: <Users size={24} />, bg: "var(--info-bg)", color: "var(--info)" },
    { title: "Active Donors", value: data.totalDonors, icon: <Heart size={24} />, bg: "var(--primary-light)", color: "var(--primary)" },
    { title: "Certified Blood Banks", value: data.totalBloodBanks, icon: <Building2 size={24} />, bg: "var(--warning-bg)", color: "var(--warning)" },
    { title: "Total Units in Network", value: data.totalUnits, icon: <Droplet size={24} />, bg: "var(--success-bg)", color: "var(--success)" },
    { title: "Active Urgent Requests", value: data.activeRequests, icon: <AlertOctagon size={24} />, bg: "var(--danger-bg)", color: "var(--danger)" },
    { title: "Completed Donations", value: data.completedRequests, icon: <CheckCircle2 size={24} />, bg: "var(--success-bg)", color: "var(--success)" },
  ];

  return (
    <div className="section-padding">
      <div className="container">
        {/* Header */}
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
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <ShieldCheck size={24} color="var(--primary)" />
              <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>
                Central Administration Portal
              </h1>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
              State Transfusion Authority • System-Wide Oversight &amp; Audit Logs
            </p>
          </div>

          <Link to="/admin/reports" className="btn btn-primary">
            <FileText size={18} /> View Analytics &amp; Reports
          </Link>
        </div>

        {/* 6 High-Level System Metrics */}
        <div className="grid-3" style={{ marginBottom: "2.5rem" }}>
          {stats.map((s, idx) => (
            <div key={idx} className="card card-hover">
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div style={{ background: s.bg, color: s.color, padding: "12px", borderRadius: "10px" }}>
                  {s.icon}
                </div>
                <div>
                  <div style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--secondary)", lineHeight: 1.1 }}>
                    {s.value}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500, marginTop: "2px" }}>
                    {s.title}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Admin Navigation Quick Action Tiles */}
        <div className="grid-4" style={{ marginBottom: "2.5rem" }}>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>User Management</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Oversee patient accounts, permissions, and audit logs.
            </p>
            <Link to="/admin/users" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
              Manage Users &rarr;
            </Link>
          </div>

          <div className="card" style={{ padding: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Donor Roster</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Filter by blood group and verify volunteer credentials.
            </p>
            <Link to="/admin/donors" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
              Manage Donors &rarr;
            </Link>
          </div>

          <div className="card" style={{ padding: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Blood Banks</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Approve new transfusion centers and license records.
            </p>
            <Link to="/admin/blood-banks" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
              Manage Blood Banks &rarr;
            </Link>
          </div>

          <div className="card" style={{ padding: "1.5rem" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Transfusion Queue</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Track emergency requisitions and priority fulfillment.
            </p>
            <Link to="/admin/requests" className="btn btn-outline btn-sm" style={{ width: "100%" }}>
              Manage Requests &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
