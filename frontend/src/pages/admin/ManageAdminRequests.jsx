import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Droplet, AlertOctagon, Eye, Check } from "lucide-react";

const DEFAULT_REQUESTS = [
  { id: "REQ-901234", patient: "Sunita K.", group: "O+", units: 2, hospital: "Civil District Hospital", urgency: "emergency", status: "matching", city: "Nashik" },
  { id: "REQ-489211", patient: "Aarav Sharma", group: "O+", units: 2, hospital: "Civil District Hospital", urgency: "urgent", status: "confirmed", city: "Nashik" },
  { id: "REQ-849123", patient: "Mahesh Patil", group: "O+", units: 1, hospital: "Apollo Hospital", urgency: "urgent", status: "matching", city: "Nashik" },
  { id: "REQ-310942", patient: "Pooja Verma", group: "B+", units: 1, hospital: "Apollo Hospital", urgency: "standard", status: "completed", city: "Nashik" },
];

export default function ManageAdminRequests() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState(DEFAULT_REQUESTS);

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
              group: r.bloodGroup || r.group,
              units: r.unitsRequired || r.units,
              hospital: r.hospitalName || r.hospital,
              urgency: r.urgency || "urgent",
              status: r.status || "matching",
              city: r.hospitalCity || r.city || "Nashik",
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
            setRequests(parsed.map(r => ({
              id: r.requestId || r.id,
              patient: r.patientName || r.patient,
              group: r.bloodGroup || r.group,
              units: r.unitsRequired || r.units,
              hospital: r.hospitalName || r.hospital,
              urgency: r.urgency || "urgent",
              status: r.status || "matching",
              city: r.hospitalCity || r.city || "Nashik",
            })));
          }
        } catch (e) {}
      }
    };

    fetchRequests();
  }, []);

  const deleteOrClose = async (id) => {
    const updated = requests.filter((r) => r.id !== id);
    setRequests(updated);
    localStorage.setItem("bds_requests", JSON.stringify(updated));

    try {
      await fetch(`/api/requests/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
        body: JSON.stringify({ status: "completed" }),
      });
    } catch (e) {}

    showToast(`Request ${id} archived from queue.`, "info");
  };

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">System Oversight</span>
          <h1 className="section-title">Manage All Blood Requests</h1>
          <p className="section-desc">
            Centralized monitor for standard, urgent, and emergency transfusion requests across all medical centers.
          </p>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Patient Name</th>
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
                    <td><span className="blood-badge">{r.group}</span></td>
                    <td>{r.units}</td>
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
                        <Link to={`/user/track-request/${r.id}`} className="btn btn-outline btn-sm">
                          <Eye size={12} /> Track
                        </Link>
                        <button onClick={() => deleteOrClose(r.id)} className="btn btn-secondary btn-sm">
                          Close
                        </button>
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
