import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import StatusStepper from "../../components/StatusStepper";
import { useToast } from "../../context/ToastContext";
import { 
  Droplet, 
  MapPin, 
  Hospital, 
  Phone, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertOctagon, 
  UserCheck, 
  RefreshCw 
} from "lucide-react";

export default function TrackRequest() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load request from backend API or localStorage
  useEffect(() => {
    const loadRequest = async () => {
      try {
        const res = await fetch(`/api/requests/${id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.request) {
            const r = data.request;
            setRequest({
              id: r.requestId || r._id,
              patientName: r.patientName,
              bloodGroup: r.bloodGroup,
              unitsRequired: r.unitsRequired,
              hospitalName: r.hospitalName,
              hospitalCity: r.hospitalCity,
              urgency: r.urgency,
              status: r.status,
              requiredDate: r.requiredDate ? new Date(r.requiredDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
              contactPhone: r.contactPhone,
              matchedBank: r.assignedBloodBank?.name || "Nashik Red Cross Blood Centre",
              matchedBankPhone: r.assignedBloodBank?.phone || "0253-2578901",
              assignedDonor: r.acceptedDonors?.length
                ? r.acceptedDonors.map((d) => `${d.name} (${d.bloodGroup})`).join(", ")
                : r.assignedDonor?.name
                ? `${r.assignedDonor.name} (Volunteer Donor)`
                : r.alertStats?.alerted
                ? "Waiting for a donor to accept"
                : "2 Donors Notified nearby",
              alertStats: r.alertStats || null,
              createdAt: r.createdAt || new Date().toISOString(),
            });
            setLoading(false);
            return;
          }
        }
      } catch (e) {}

      const stored = JSON.parse(localStorage.getItem("bds_requests") || "[]");
      const found = stored.find((r) => r.id === id || r.requestId === id);

      if (found) {
        setRequest({
          id: found.id || found.requestId,
          patientName: found.patientName || found.patient,
          bloodGroup: found.bloodGroup || found.group,
          unitsRequired: found.unitsRequired || found.units || 1,
          hospitalName: found.hospitalName || found.hospital || "Civil District Hospital, Nashik",
          hospitalCity: found.hospitalCity || found.city || "Nashik",
          urgency: found.urgency || "urgent",
          status: found.status || "matching",
          requiredDate: found.requiredDate || new Date().toISOString().split("T")[0],
          contactPhone: found.contactPhone || "9823012345",
          matchedBank: found.matchedBank || "Nashik Red Cross Blood Centre",
          matchedBankPhone: found.matchedBankPhone || "0253-2578901",
          assignedDonor: found.assignedDonor || "Rahul Sharma (Volunteer Donor)",
          createdAt: found.createdAt || new Date().toISOString(),
        });
      } else {
        // Sample fallback request data for demonstration
        setRequest({
          id: id || "REQ-489211",
          patientName: "Aarav Sharma",
          bloodGroup: "O+",
          unitsRequired: 2,
          hospitalName: "Civil District Hospital, Nashik",
          hospitalCity: "Nashik",
          urgency: "urgent",
          status: "confirmed",
          requiredDate: new Date().toISOString().split("T")[0],
          contactPhone: "9823012345",
          matchedBank: "Nashik Red Cross Blood Centre",
          matchedBankPhone: "0253-2578901",
          assignedDonor: "Rahul Sharma (Volunteer Donor)",
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        });
      }
      setLoading(false);
    };

    loadRequest();
  }, [id]);

  const advanceStatus = async (nextStatus) => {
    if (!request) return;
    const updated = { ...request, status: nextStatus };
    setRequest(updated);

    const stored = JSON.parse(localStorage.getItem("bds_requests") || "[]");
    const idx = stored.findIndex((r) => (r.id || r.requestId) === request.id);
    if (idx !== -1) {
      stored[idx].status = nextStatus;
      localStorage.setItem("bds_requests", JSON.stringify(stored));
    }

    try {
      await fetch(`/api/requests/${request.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch (e) {}

    showToast(`Request status updated to: ${nextStatus.toUpperCase()}`, "info");
  };

  if (loading) {
    return <div className="section-padding container text-center">Loading request details...</div>;
  }

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "860px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <span className="section-subtitle">Live Tracking Portal</span>
            <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>
              Blood Request: {request.id}
            </h1>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <span className="blood-badge" style={{ fontSize: "1.1rem", padding: "6px 16px" }}>
              {request.bloodGroup} Needed
            </span>
            <span className={`badge ${request.urgency === "emergency" ? "badge-danger" : "badge-warning"}`} style={{ fontSize: "0.85rem" }}>
              {request.urgency ? request.urgency.toUpperCase() : "URGENT"}
            </span>
          </div>
        </div>

        {/* Visual Stepper */}
        <div className="card" style={{ padding: "2rem 1.5rem", marginBottom: "2rem" }}>
          <StatusStepper currentStatus={request.status} />
        </div>

        {/* Request Details Grid */}
        <div className="grid-2" style={{ marginBottom: "2rem" }}>
          {/* Patient Card */}
          <div className="card">
            <h3 style={{ fontSize: "1.15rem", marginBottom: "1rem", color: "var(--secondary)", display: "flex", alignItems: "center", gap: "8px" }}>
              <Droplet size={18} color="var(--primary)" />
              <span>Patient & Requirement Details</span>
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.925rem" }}>
              <div><strong>Patient Name:</strong> {request.patientName}</div>
              <div><strong>Units Required:</strong> {request.unitsRequired} Units / Pints</div>
              <div><strong>Hospital:</strong> {request.hospitalName}</div>
              <div><strong>City / Location:</strong> {request.hospitalCity}</div>
              <div><strong>Contact Attender:</strong> {request.contactPhone}</div>
            </div>
          </div>

          {/* Fulfillment Status Card */}
          <div className="card">
            <h3 style={{ fontSize: "1.15rem", marginBottom: "1rem", color: "var(--secondary)", display: "flex", alignItems: "center", gap: "8px" }}>
              <UserCheck size={18} color="var(--success)" />
              <span>Transfusion Coordination</span>
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.925rem" }}>
              <div>
                <strong>Assigned Blood Bank:</strong>{" "}
                {request.matchedBank || "Nashik Red Cross Blood Centre"}
              </div>
              <div>
                <strong>Bank Hotline:</strong>{" "}
                <a href={`tel:${request.matchedBankPhone || "0253-2578901"}`} style={{ fontWeight: 700 }}>
                  {request.matchedBankPhone || "0253-2578901"}
                </a>
              </div>
              <div>
                <strong>Matched Volunteer Donor:</strong>{" "}
                <span style={{ color: "var(--primary)", fontWeight: 700 }}>
                  {request.assignedDonor || "2 Donors Notified nearby"}
                </span>
              </div>
              {request.alertStats && request.alertStats.alerted > 0 && (
                <div>
                  <strong>Donor Alerts:</strong>{" "}
                  <span style={{ fontWeight: 600 }}>
                    {request.alertStats.alerted} alerted &middot;{" "}
                    <span style={{ color: "var(--success)" }}>{request.alertStats.accepted} accepted</span> &middot;{" "}
                    {request.alertStats.pending} waiting &middot; {request.alertStats.declined} declined
                  </span>
                </div>
              )}
              <div>
                <strong>Status Message:</strong>{" "}
                <span style={{ color: "var(--success)", fontWeight: 600 }}>
                  Reserved units verified. Ready for courier / attender pickup.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Viva Demonstration Control: Advance Status Stepper */}
        <div className="card" style={{ padding: "1.5rem", backgroundColor: "var(--bg-subtle)", border: "1px dashed var(--primary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <strong style={{ color: "var(--secondary)", display: "block" }}>
                College Project Viva Demonstration:
              </strong>
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Simulate full real-time lifecycle progression of this transfusion request.
              </span>
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button onClick={() => advanceStatus("requested")} className="btn btn-outline btn-sm">1. Requested</button>
              <button onClick={() => advanceStatus("matching")} className="btn btn-outline btn-sm">2. Matching</button>
              <button onClick={() => advanceStatus("found")} className="btn btn-outline btn-sm">3. Found</button>
              <button onClick={() => advanceStatus("confirmed")} className="btn btn-outline btn-sm">4. Confirmed</button>
              <button onClick={() => advanceStatus("collected")} className="btn btn-outline btn-sm">5. Collected</button>
              <button onClick={() => advanceStatus("completed")} className="btn btn-primary btn-sm">6. Completed</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
