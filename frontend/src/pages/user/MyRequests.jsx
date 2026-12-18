import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Droplet, Plus, ArrowRight, Eye, Calendar, MapPin } from "lucide-react";

export default function MyRequests() {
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
          hospitalCity: "Nashik",
          status: "confirmed",
          urgency: "urgent",
          requiredDate: "2024-09-15",
          createdAt: "2024-09-12T10:30:00Z",
        },
        {
          id: "REQ-310942",
          patientName: "Pooja Verma (Family)",
          bloodGroup: "B+",
          unitsRequired: 1,
          hospitalName: "Apollo Hospital, Nashik",
          hospitalCity: "Nashik",
          status: "completed",
          urgency: "standard",
          requiredDate: "2024-07-20",
          createdAt: "2024-07-18T08:15:00Z",
        },
      ]);
    }
  }, []);

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "960px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <span className="section-subtitle">History &amp; Real-Time Tracking</span>
            <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>My Blood Requests</h1>
          </div>
          <Link to="/request-blood" className="btn btn-primary">
            <Plus size={16} /> New Blood Request
          </Link>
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
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.id}</strong></td>
                    <td>{r.patientName}</td>
                    <td><span className="blood-badge">{r.bloodGroup}</span></td>
                    <td><strong>{r.unitsRequired}</strong></td>
                    <td>{r.hospitalName}</td>
                    <td>
                      <span className={`badge ${r.status === "completed" ? "badge-success" : r.status === "confirmed" ? "badge-info" : "badge-warning"}`}>
                        {r.status ? r.status.toUpperCase() : "MATCHING"}
                      </span>
                    </td>
                    <td>
                      <Link to={`/user/track-request/${r.id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} /> Track Timeline
                      </Link>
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
