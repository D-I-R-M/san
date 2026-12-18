import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { AlertOctagon, CheckCircle2, Info, Check, Hospital, MapPin, XCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const timeAgo = (iso) => {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.round(hrs / 24)} day(s) ago`;
};

export default function DonorNotifications() {
  const { token } = useAuth();
  const { showToast } = useToast();

  // Live emergency alerts matched to this donor by the backend
  const [alerts, setAlerts] = useState([]);
  const [busyId, setBusyId] = useState(null);

  // General (non-emergency) notifications
  const [notifs, setNotifs] = useState([
    {
      id: "n-2",
      title: "Donation Milestone: Next Eligible Date Reached!",
      body: "You have completed your mandatory 90-day rest interval since your last donation. You are ready to save lives again!",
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

  const loadAlerts = useCallback(async () => {
    try {
      const res = await fetch("/api/requests/alerts/mine", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.success) setAlerts(data.alerts);
    } catch {
      // Backend offline: nothing to show
    }
  }, [token]);

  useEffect(() => {
    loadAlerts();
    const timer = setInterval(loadAlerts, 15000); // pick up new alerts without a refresh
    return () => clearInterval(timer);
  }, [loadAlerts]);

  const respond = async (requestId, response) => {
    setBusyId(requestId);
    try {
      const res = await fetch(`/api/requests/${requestId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ response }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.message || "Could not send your response.", "error");
      } else {
        showToast(
          response === "accept"
            ? "Thank you! The patient's team can now see that you are on the way."
            : "Noted. We will look for another donor.",
          response === "accept" ? "success" : "info"
        );
        await loadAlerts();
      }
    } catch {
      showToast("Could not reach the server. Please try again.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const markAllRead = () => {
    setNotifs(notifs.map((n) => ({ ...n, read: true })));
  };

  const pending = alerts.filter((a) => a.myStatus === "sent");
  const answered = alerts.filter((a) => a.myStatus !== "sent");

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

        {/* Live emergency alerts */}
        {pending.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
            {pending.map((a) => (
              <div
                key={a.requestId}
                className="card"
                style={{
                  padding: "1.25rem",
                  backgroundColor: "var(--danger-bg)",
                  borderColor: "var(--danger-border)",
                  borderLeft: "4px solid var(--danger)",
                }}
              >
                <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "10px",
                      backgroundColor: "#ffffff",
                      color: "var(--danger)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <AlertOctagon size={22} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginBottom: "4px" }}>
                      <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)" }}>
                        {a.urgency === "emergency" ? "EMERGENCY" : "URGENT"}: {a.bloodGroup} blood needed ({a.unitsRequired}{" "}
                        unit{a.unitsRequired === 1 ? "" : "s"})
                      </h4>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                        {timeAgo(a.sentAt)}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.875rem", color: "var(--text-main)", display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Hospital size={14} color="var(--primary)" /> {a.hospitalName}
                        {a.hospitalArea ? ` (${a.hospitalArea})` : ""}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <MapPin size={14} color="var(--primary)" /> {a.hospitalCity}
                        {a.distanceKm != null ? ` · ${a.distanceKm} km away` : ""}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                      <button
                        className="btn btn-primary btn-sm"
                        disabled={busyId === a.requestId}
                        onClick={() => respond(a.requestId, "accept")}
                      >
                        I Can Donate
                      </button>
                      <button
                        className="btn btn-outline btn-sm"
                        disabled={busyId === a.requestId}
                        onClick={() => respond(a.requestId, "decline")}
                      >
                        Can&apos;t Right Now
                      </button>
                      <Link to={`/user/track-request/${a.requestId}`} style={{ fontSize: "0.825rem", alignSelf: "center" }}>
                        View request &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* Alerts the donor has already answered */}
          {answered.map((a) => (
            <div
              key={a.requestId}
              className="card"
              style={{ padding: "1.25rem", display: "flex", gap: "1rem", alignItems: "flex-start" }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: a.myStatus === "accepted" ? "var(--success-bg)" : "var(--bg-subtle)",
                  color: a.myStatus === "accepted" ? "var(--success)" : "var(--text-muted)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {a.myStatus === "accepted" ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", marginBottom: "4px" }}>
                  <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)" }}>
                    {a.myStatus === "accepted" ? "You accepted" : "You declined"}: {a.bloodGroup} at {a.hospitalName}
                  </h4>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
                    {timeAgo(a.respondedAt)}
                  </span>
                </div>
                {a.myStatus === "accepted" && (
                  <p style={{ fontSize: "0.9rem", color: "var(--text-main)", lineHeight: 1.5 }}>
                    Please head to the hospital and contact the attender
                    {a.contactPhone ? (
                      <>
                        {" "}on <a href={`tel:${a.contactPhone}`} style={{ fontWeight: 700 }}>{a.contactPhone}</a>
                      </>
                    ) : null}
                    .{" "}
                    <Link to={`/user/track-request/${a.requestId}`}>Track request &rarr;</Link>
                  </p>
                )}
              </div>
            </div>
          ))}

          {alerts.length === 0 && (
            <div className="card" style={{ padding: "1.25rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
              No emergency alerts right now. When a patient nearby needs your blood group, it will appear here.
            </div>
          )}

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
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  backgroundColor: n.type === "success" ? "var(--success-bg)" : "var(--info-bg)",
                  color: n.type === "success" ? "var(--success)" : "var(--info)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {n.type === "success" ? <CheckCircle2 size={22} /> : <Info size={22} />}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)" }}>{n.title}</h4>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{n.time}</span>
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--text-main)", lineHeight: 1.5 }}>{n.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
