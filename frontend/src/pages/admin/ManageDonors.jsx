import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Heart, Search, CheckCircle, ShieldCheck } from "lucide-react";
import { BLOOD_GROUPS } from "../../utils/bloodCompatibility";

const DEFAULT_DONORS = [
  { id: "d-1", name: "Anushka Sharma", bloodGroup: "O+", city: "Nashik", phone: "9823012345", donations: 6, verified: true, available: true },
  { id: "d-2", name: "Anupam Mittal", bloodGroup: "A+", city: "Itanagar", phone: "9876543210", donations: 4, verified: true, available: true },
  { id: "d-3", name: "Vikram Patil", bloodGroup: "B+", city: "Nainital", phone: "9822112233", donations: 8, verified: true, available: true },
  { id: "d-4", name: "Dr. Binay Kumar Pandey", bloodGroup: "O-", city: "Rudrapur", phone: "9850123456", donations: 11, verified: true, available: true },
  { id: "d-5", name: "Arnesh Raina", bloodGroup: "AB+", city: "Nashik", phone: "9860987654", donations: 3, verified: false, available: false },
  { id: "d-6", name: "Priyanka Reddy", bloodGroup: "B-", city: "Haldwani", phone: "9823998877", donations: 5, verified: true, available: true },
];

export default function ManageDonors() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [filterGroup, setFilterGroup] = useState("All");
  const [donors, setDonors] = useState(DEFAULT_DONORS);

  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const res = await fetch("/api/admin/donors", {
          headers: { Authorization: `Bearer ${token || "demo-jwt-token-123"}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.donors) && json.donors.length > 0) {
            const mapped = json.donors.map((d) => ({
              id: d._id || d.id,
              name: d.name,
              bloodGroup: d.bloodGroup,
              city: d.city || "Nashik",
              phone: d.phone,
              donations: d.donationCount || 0,
              verified: d.isVerified !== false,
              available: d.isAvailable !== false,
            }));
            setDonors(mapped);
            localStorage.setItem("bds_admin_donors", JSON.stringify(mapped));
            return;
          }
        }
      } catch (e) {}

      const cached = localStorage.getItem("bds_admin_donors");
      if (cached) {
        try { setDonors(JSON.parse(cached)); } catch (e) {}
      } else {
        localStorage.setItem("bds_admin_donors", JSON.stringify(DEFAULT_DONORS));
      }
    };

    fetchDonors();
  }, [token]);

  const toggleVerify = async (id) => {
    let nextStatus = true;
    const updated = donors.map((d) => {
      if (d.id === id) {
        nextStatus = !d.verified;
        showToast(`Donor ${d.name} verification status set to: ${nextStatus ? "VERIFIED" : "UNVERIFIED"}`, "success");
        return { ...d, verified: nextStatus };
      }
      return d;
    });

    setDonors(updated);
    localStorage.setItem("bds_admin_donors", JSON.stringify(updated));

    try {
      await fetch(`/api/admin/donors/${id}/verify`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
      });
    } catch (e) {}
  };

  const filtered = donors.filter(
    (d) => filterGroup === "All" || d.bloodGroup === filterGroup
  );

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Volunteer Oversight</span>
          <h1 className="section-title">Manage Registered Donors</h1>
          <p className="section-desc">
            Filter, verify medical credentials, and manage volunteer availability across regional centers.
          </p>
        </div>

        <div className="card" style={{ padding: "1.25rem 1.5rem", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <label className="form-label" style={{ marginBottom: 0 }}>Filter by Blood Group:</label>
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="form-select"
              style={{ width: "auto" }}
            >
              <option value="All">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Showing <strong>{filtered.length}</strong> donors
          </div>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Donor ID</th>
                  <th>Name</th>
                  <th>Blood Group</th>
                  <th>City</th>
                  <th>Donations</th>
                  <th>Verification</th>
                  <th>Availability</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.id}</strong></td>
                    <td>{d.name}</td>
                    <td><span className="blood-badge">{d.bloodGroup}</span></td>
                    <td>{d.city}</td>
                    <td><strong>{d.donations} Times</strong></td>
                    <td>
                      <span className={`badge ${d.verified ? "badge-success" : "badge-warning"}`}>
                        {d.verified ? "Verified" : "Pending Review"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${d.available ? "badge-success" : "badge-neutral"}`}>
                        {d.available ? "Available" : "On Rest"}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleVerify(d.id)}
                        className="btn btn-outline btn-sm"
                      >
                        {d.verified ? "Revoke Badge" : "Approve Badge"}
                      </button>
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
