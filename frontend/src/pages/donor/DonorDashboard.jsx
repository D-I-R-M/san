import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { 
  Heart, 
  Droplet, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertOctagon, 
  Award, 
  User, 
  Bell, 
  ArrowRight,
  Sparkles
} from "lucide-react";

export default function DonorDashboard() {
  const { user, token, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [isAvailable, setIsAvailable] = useState(user?.isAvailable !== false);
  const [matchingRequests, setMatchingRequests] = useState([
    {
      id: "REQ-901234",
      patient: "Sunita K.",
      bloodGroup: user?.bloodGroup || "O+",
      units: 2,
      hospital: "Civil District Hospital, Nashik",
      urgency: "emergency",
      distance: "2.4 km",
      time: "25 mins ago",
    },
    {
      id: "REQ-849123",
      patient: "Mahesh Patil",
      bloodGroup: user?.bloodGroup || "O+",
      units: 1,
      hospital: "Apollo Hospital, Nashik",
      urgency: "urgent",
      distance: "4.1 km",
      time: "2 hours ago",
    },
  ]);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("/api/requests");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.requests) && json.requests.length > 0) {
            const mapped = json.requests.map((r) => ({
              id: r.requestId || r.id,
              patient: r.patientName || r.patient,
              bloodGroup: r.bloodGroup,
              units: r.unitsRequired || r.units,
              hospital: r.hospitalName || r.hospital,
              urgency: r.urgency || "urgent",
              distance: "3.2 km",
              time: "Recent",
            }));
            setMatchingRequests(mapped.slice(0, 3));
            return;
          }
        }
      } catch (e) {}

      const cached = localStorage.getItem("bds_requests");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.length > 0) {
            setMatchingRequests(parsed.slice(0, 3).map((r) => ({
              id: r.requestId || r.id,
              patient: r.patientName || r.patient,
              bloodGroup: r.bloodGroup,
              units: r.unitsRequired || r.units,
              hospital: r.hospitalName || r.hospital,
              urgency: r.urgency || "urgent",
              distance: "3.2 km",
              time: "Recent",
            })));
          }
        } catch (e) {}
      }
    };

    fetchRequests();
  }, [user]);

  const toggleAvailability = async () => {
    const next = !isAvailable;
    setIsAvailable(next);
    updateProfile({ isAvailable: next });

    try {
      await fetch("/api/donors/availability", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
      });
    } catch (e) {}

    showToast(
      `Your donor status is now: ${next ? "AVAILABLE FOR EMERGENCIES" : "UNAVAILABLE (REST MODE)"}`,
      next ? "success" : "info"
    );
  };

  const donationCount = user?.donationCount || 4;
  const livesSaved = donationCount * 3;
  const lastDate = user?.lastDonationDate || "2024-04-10";

  // Calculate next eligible date (90 days after last donation)
  const nextDate = new Date(new Date(lastDate).getTime() + 90 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  return (
    <div className="section-padding">
      <div className="container">
        {/* Welcome Header */}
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
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
              <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>
                Welcome, {user?.name || "Rahul Sharma"}!
              </h1>
              <span className="blood-badge">{user?.bloodGroup || "O+"}</span>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
              Registered Voluntary Donor • {user?.city || "Nashik"} Region
            </p>
          </div>

          {/* Instant Availability Toggle Switch */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            backgroundColor: "var(--bg-subtle)",
            padding: "10px 18px",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-color)"
          }}>
            <div>
              <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--secondary)" }}>
                Emergency Availability:
              </div>
              <div style={{ fontSize: "0.75rem", color: isAvailable ? "var(--success)" : "var(--text-muted)" }}>
                {isAvailable ? "Ready to accept blood calls" : "On temporary break / rest"}
              </div>
            </div>
            <button
              onClick={toggleAvailability}
              className={`btn btn-sm ${isAvailable ? "btn-primary" : "btn-outline"}`}
            >
              {isAvailable ? "ACTIVE (ON)" : "PAUSED (OFF)"}
            </button>
          </div>
        </div>

        {/* 4 Donor Key Metrics */}
        <div className="grid-4" style={{ marginBottom: "2.5rem" }}>
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--primary-light)", color: "var(--primary)", padding: "12px", borderRadius: "10px" }}>
                <Heart size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--secondary)", lineHeight: 1.1 }}>
                  {donationCount}
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Total Blood Donations
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--success-bg)", color: "var(--success)", padding: "12px", borderRadius: "10px" }}>
                <Sparkles size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--success)", lineHeight: 1.1 }}>
                  {livesSaved}
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Lives Saved &amp; Impacted
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--info-bg)", color: "var(--info)", padding: "12px", borderRadius: "10px" }}>
                <Calendar size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--secondary)", lineHeight: 1.2 }}>
                  {lastDate}
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Last Donation Date
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--warning-bg)", color: "var(--warning)", padding: "12px", borderRadius: "10px" }}>
                <CheckCircle2 size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--secondary)", lineHeight: 1.2 }}>
                  Eligible Now
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Eligibility Status
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Sections Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 0.7fr", gap: "2rem" }} className="donor-dash-grid">
          {/* Matching Urgent Blood Requests in Area */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)" }}>
                Matching Blood Requests In Your City
              </h2>
              <Link to="/donor/requests" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                View All &rarr;
              </Link>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {matchingRequests.map((req) => (
                <div key={req.id} className="card card-hover" style={{ padding: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <span className="blood-badge">{req.bloodGroup}</span>
                        <span className={`badge ${req.urgency === "emergency" ? "badge-danger" : "badge-warning"}`}>
                          {req.urgency.toUpperCase()}
                        </span>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>• {req.time}</span>
                      </div>
                      <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)", margin: "4px 0" }}>
                        Patient: {req.patient} ({req.units} Units Needed)
                      </h4>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                        {req.hospital} • <strong style={{ color: "var(--primary)" }}>{req.distance} away</strong>
                      </div>
                    </div>

                    <Link
                      to={`/user/track-request/${req.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      I'm Willing to Donate
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions & Navigation Cards */}
          <div>
            <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)", marginBottom: "1rem" }}>
              Donor Menu
            </h2>

            <div className="card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "10px" }}>
              <Link to="/donor/profile" className="btn btn-outline" style={{ justifyContent: "flex-start" }}>
                <User size={16} /> Edit My Profile &amp; City
              </Link>
              <Link to="/donor/history" className="btn btn-outline" style={{ justifyContent: "flex-start" }}>
                <Award size={16} /> View Donation History &amp; Certificates
              </Link>
              <Link to="/donor/requests" className="btn btn-outline" style={{ justifyContent: "flex-start" }}>
                <Droplet size={16} /> Browse Matching Requests
              </Link>
              <Link to="/donor/notifications" className="btn btn-outline" style={{ justifyContent: "flex-start" }}>
                <Bell size={16} /> Notifications &amp; Alerts (2 Unread)
              </Link>
              <Link to="/eligibility-checker" className="btn btn-outline" style={{ justifyContent: "flex-start" }}>
                <CheckCircle2 size={16} /> Medical Self-Assessment Test
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .donor-dash-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
