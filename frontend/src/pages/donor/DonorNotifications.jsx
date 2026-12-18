import React, { useState } from "react";
import { Bell, AlertOctagon, CheckCircle2, Info, Check, Trash2 } from "lucide-react";

export default function DonorNotifications() {
  const [notifs, setNotifs] = useState([
    {
      id: "n-1",
      title: "CRITICAL: Urgent O+ Blood Needed at Civil Hospital",
      body: "Emergency trauma transfusion for 2 units needed immediately within 2 km of your location.",
      time: "25 minutes ago",
      type: "emergency",
      read: false,
    },
    {
      id: "n-2",
      title: "Donation Milestone: Next Eligible Date Reached!",
      body: "You have completed your mandatory 90-day rest interval since your last donation on 10th April. You are ready to save lives again!",
      time: "2 days ago",
      type: "info",
      read: false,
    },
    {
      id: "n-3",
      title: "Certificate of Appreciation Issued",
      body: "Your previous donation at Nashik Red Cross Blood Centre has been certified. Download your certificate in Donation History.",
      time: "1 week ago",
      type: "success",
      read: true,
    },
  ]);

  const markAllRead = () => {
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "780px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <span className="section-subtitle">Alerts &amp; Broadcasts</span>
            <h1 style={{ fontSize: "1.75rem", color: "var(--secondary)" }}>Donor Notifications</h1>
          </div>
          <button onClick={markAllRead} className="btn btn-outline btn-sm">
            <Check size={14} /> Mark All as Read
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {notifs.map((n) => (
            <div
              key={n.id}
              className="card"
              style={{
                padding: "1.25rem",
                backgroundColor: n.read ? "#ffffff" : "var(--primary-light)",
                borderColor: n.read ? "var(--border-color)" : "var(--primary-subtle)",
                display: "flex",
                gap: "1rem",
                alignItems: "flex-start"
              }}
            >
              <div style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                backgroundColor: n.type === "emergency" ? "var(--danger-bg)" : n.type === "success" ? "var(--success-bg)" : "var(--info-bg)",
                color: n.type === "emergency" ? "var(--danger)" : n.type === "success" ? "var(--success)" : "var(--info)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                {n.type === "emergency" && <AlertOctagon size={22} />}
                {n.type === "success" && <CheckCircle2 size={22} />}
                {n.type === "info" && <Info size={22} />}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)" }}>{n.title}</h4>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{n.time}</span>
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--text-main)", lineHeight: 1.5 }}>
                  {n.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
