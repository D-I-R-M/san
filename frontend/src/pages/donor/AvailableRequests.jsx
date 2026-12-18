import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { isCompatible } from "../../utils/bloodCompatibility";
import { Droplet, MapPin, Hospital, Clock, CheckCircle2, AlertOctagon } from "lucide-react";

const DEFAULT_AVAILABLE = [
  {
    id: "REQ-901234",
    patient: "Sunita Kulkarni",
    bloodGroup: "O+",
    units: 2,
    hospital: "Civil District Hospital, Nashik",
    city: "Nashik",
    area: "Trimbak Naka",
    urgency: "emergency",
    contact: "9823012345",
    time: "20 mins ago",
    accepted: false,
  },
  {
    id: "REQ-849123",
    patient: "Mahesh Patil",
    bloodGroup: "O+",
    units: 1,
    hospital: "Apollo Hospital, Nashik",
    city: "Nashik",
    area: "Gangapur Road",
    urgency: "urgent",
    contact: "9876543210",
    time: "1 hour ago",
    accepted: false,
  },
  {
    id: "REQ-782190",
    patient: "Deepak Shinde",
    bloodGroup: "O+",
    units: 2,
    hospital: "Wockhardt Super Specialty Hospital",
    city: "Nashik",
    area: "Mumbai Naka",
    urgency: "standard",
    contact: "9822198765",
    time: "3 hours ago",
    accepted: false,
  },
];

export default function AvailableRequests() {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const donorGroup = user?.bloodGroup || "O+";

  const [requests, setRequests] = useState(DEFAULT_AVAILABLE);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("/api/requests");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.requests) && json.requests.length > 0) {
            const mapped = json.requests
              .filter((r) => r.bloodGroup === donorGroup || isCompatible(donorGroup, r.bloodGroup))
              .map((r) => ({
                id: r.requestId || r.id,
                patient: r.patientName || r.patient,
                bloodGroup: r.bloodGroup,
                units: r.unitsRequired || r.units,
                hospital: r.hospitalName || r.hospital,
                city: r.hospitalCity || "Nashik",
                area: r.hospitalArea || "Central",
                urgency: r.urgency || "urgent",
                contact: r.contactPhone || "9823000000",
                time: "Recently Posted",
                accepted: r.status === "confirmed" || r.status === "found",
              }));
            setRequests(mapped);
            return;
          }
        }
      } catch (e) {}

      const cached = localStorage.getItem("bds_requests");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.length > 0) {
            setRequests(parsed.map((r) => ({
              id: r.requestId || r.id,
              patient: r.patientName || r.patient,
              bloodGroup: r.bloodGroup,
              units: r.unitsRequired || r.units,
              hospital: r.hospitalName || r.hospital,
              city: r.hospitalCity || "Nashik",
              area: r.hospitalArea || "Central",
              urgency: r.urgency || "urgent",
              contact: r.contactPhone || "9823000000",
              time: "Recently Posted",
              accepted: false,
            })));
          }
        } catch (e) {}
      }
    };

    fetchRequests();
  }, [donorGroup]);

  const handleAccept = async (reqId) => {
    setRequests(
      requests.map((r) => (r.id === reqId ? { ...r, accepted: true } : r))
    );

    // Update stored requests
    const stored = JSON.parse(localStorage.getItem("bds_requests") || "[]");
    const idx = stored.findIndex((r) => (r.requestId || r.id) === reqId);
    if (idx !== -1) {
      stored[idx].status = "found";
      stored[idx].assignedDonor = `${user?.name || "Rahul Sharma"} (Volunteer Donor)`;
      localStorage.setItem("bds_requests", JSON.stringify(stored));
    }

    try {
      await fetch(`/api/requests/${reqId}/respond`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
        body: JSON.stringify({ response: "accept" }),
      });
    } catch (e) {}

    showToast("Thank you! You have confirmed your willingness to donate. The hospital attender has been notified.", "success");
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "900px" }}>
        <div className="section-header">
          <span className="section-subtitle">Compatible Transfusion Requisitions</span>
          <h1 className="section-title">Available Blood Requests</h1>
          <p className="section-desc">
            Active patient requests compatible with your blood group ({user?.bloodGroup || "O+"}) in {user?.city || "Nashik"}.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {requests.map((req) => (
            <div
              key={req.id}
              className="card card-hover"
              style={{
                padding: "1.5rem",
                borderLeft: req.urgency === "emergency" ? "4px solid #DC2626" : "4px solid #F59E0B"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <span className="blood-badge">{req.bloodGroup}</span>
                    <span className={`badge ${req.urgency === "emergency" ? "badge-danger" : "badge-warning"}`}>
                      {req.urgency.toUpperCase()}
                    </span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>• {req.time}</span>
                  </div>

                  <h3 style={{ fontSize: "1.2rem", color: "var(--secondary)", margin: "4px 0" }}>
                    Patient: {req.patient} ({req.units} Units Needed)
                  </h3>

                  <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px" }}>
                    <Hospital size={14} color="var(--primary)" />
                    <span>{req.hospital} ({req.area})</span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                  {req.accepted ? (
                    <span className="badge badge-success" style={{ padding: "8px 14px", fontSize: "0.85rem" }}>
                      <CheckCircle2 size={16} /> Donation Scheduled
                    </span>
                  ) : (
                    <button
                      onClick={() => handleAccept(req.id)}
                      className="btn btn-primary btn-sm"
                    >
                      I Can Donate Blood
                    </button>
                  )}

                  <Link to={`/user/track-request/${req.id}`} style={{ fontSize: "0.825rem", color: "var(--text-muted)" }}>
                    View Live Tracker &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
