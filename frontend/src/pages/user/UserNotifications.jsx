import React, { useState } from "react";
import { Bell, CheckCircle2, Hospital, Heart, Check } from "lucide-react";

export default function UserNotifications() {
  const [notifs, setNotifs] = useState([
    {
      id: "un-1",
      title: "Blood Units Confirmed for Request REQ-489211",
      body: "Nashik Red Cross Blood Centre has reserved 2 units of O+ blood for patient Aarav Sharma.",
      time: "40 mins ago",
      read: false,
    },
    {
      id: "un-2",
      title: "Volunteer Donor Rahul Sharma Accepted Call",
      body: "A registered voluntary donor has confirmed willingness to donate for your patient requisition.",
      time: "2 hours ago",
      read: false,
    },
    {
      id: "un-3",
      title: "Transfusion Completed Successfully",
      body: "Your request REQ-310942 has been logged as fully fulfilled. Thank you for using BloodCare.",
      time: "3 weeks ago",
      read: true,
    },
  ]);

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "780px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <div>
            <span className="section-subtitle">Fulfillment Updates</span>
            <h1 style={{ fontSize: "1.75rem", color: "var(--secondary)" }}>User Notifications</h1>
          </div>
          <button
            onClick={() => setNotifs(notifs.map((n) => ({ ...n, read: true })))}
            className="btn btn-outline btn-sm"
          >
            <Check size={14} /> Mark All Read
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
                backgroundColor: "var(--success-bg)",
                color: "var(--success)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}>
                <CheckCircle2 size={22} />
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
