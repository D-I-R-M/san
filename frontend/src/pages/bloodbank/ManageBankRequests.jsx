import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { CheckCircle2, Clock, AlertTriangle, Eye, Check } from "lucide-react";

const DEFAULT_BANK_REQUESTS = [
  {
    id: "REQ-489211",
    patient: "Aarav Sharma",
    bloodGroup: "O+",
    units: 2,
    hospital: "Civil District Hospital, Nashik",
    urgency: "urgent",
    status: "confirmed",
    contactPhone: "9823012345",
  },
  {
    id: "REQ-901234",
    patient: "Sunita Kulkarni",
    bloodGroup: "O+",
    units: 2,
    hospital: "Civil District Hospital, Nashik",
    urgency: "emergency",
    status: "matching",
    contactPhone: "9876543210",
  },
  {
    id: "REQ-748192",
    patient: "Rajendra Kale",
    bloodGroup: "B+",
    units: 1,
    hospital: "Apollo Hospital",
    urgency: "standard",
    status: "collected",
    contactPhone: "9822114455",
  },
];

export default function ManageBankRequests() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState(DEFAULT_BANK_REQUESTS);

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
              status: r.status || "matching",
              contactPhone: r.contactPhone,
            }));
            setRequests(mapped);
            localStorage.setItem("bds_requests", JSON.stringify(mapped));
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
              urgency: r.urgency || "urgent",
              status: r.status || "matching",
              contactPhone: r.contactPhone,
            })));
          }
        } catch (e) {}
      }
    };

    fetchRequests();
  }, []);

  const updateStatus = async (id, newStatus) => {
    const updated = requests.map((r) => (r.id === id ? { ...r, status: newStatus } : r));
    setRequests(updated);
    localStorage.setItem("bds_requests", JSON.stringify(updated));

    try {
      await fetch(`/api/requests/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (e) {}

    showToast(`Request ${id} marked as ${newStatus.toUpperCase()}`, "success");
  };

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Fulfillment Queue</span>
          <h1 className="section-title">Manage Transfusion Requisitions</h1>
          <p className="section-desc">
            Verify patient prescriptions, allocate reserved units from storage, and confirm handoff to hospital couriers.
          </p>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Patient</th>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Hospital</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.id}</strong></td>
                    <td>{r.patient}</td>
                    <td><span className="blood-badge">{r.bloodGroup}</span></td>
                    <td><strong>{r.units} Units</strong></td>
                    <td>{r.hospital}</td>
                    <td>
                      <span className={`badge ${r.urgency === "emergency" ? "badge-danger" : "badge-warning"}`}>
                        {r.urgency.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${r.status === "completed" ? "badge-success" : r.status === "confirmed" ? "badge-info" : "badge-warning"}`}>
                        {r.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {r.status === "matching" && (
                          <button
                            onClick={() => updateStatus(r.id, "confirmed")}
                            className="btn btn-primary btn-sm"
                          >
                            Reserve Units
                          </button>
                        )}
                        {r.status === "confirmed" && (
                          <button
                            onClick={() => updateStatus(r.id, "collected")}
                            className="btn btn-secondary btn-sm"
                          >
                            Hand Off Blood
                          </button>
                        )}
                        {r.status === "collected" && (
                          <button
                            onClick={() => updateStatus(r.id, "completed")}
                            className="btn btn-primary btn-sm"
                          >
                            Mark Completed
                          </button>
                        )}
                        <Link to={`/user/track-request/${r.id}`} className="btn btn-outline btn-sm">
                          <Eye size={12} /> View
                        </Link>
                      </div>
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
