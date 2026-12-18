import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Users, Search, Trash2, CheckCircle, ShieldAlert } from "lucide-react";

const DEFAULT_USERS = [
  { id: "u-1", name: "System Administrator", email: "admin@bloodcare.org", role: "admin", status: "Active", city: "Nashik" },
  { id: "u-2", name: "Rahul Sharma", email: "donor@bloodcare.org", role: "donor", status: "Active", city: "Nashik" },
  { id: "u-3", name: "Pooja Verma", email: "user@bloodcare.org", role: "user", status: "Active", city: "Nashik" },
  { id: "u-4", name: "Nashik Red Cross Staff", email: "bank@bloodcare.org", role: "bloodbank", status: "Active", city: "Nashik" },
  { id: "u-5", name: "Vikram Patil", email: "vikram@example.com", role: "donor", status: "Active", city: "Nashik" },
  { id: "u-6", name: "Suresh Gupta", email: "suresh@example.com", role: "user", status: "Suspended", city: "Mumbai" },
];

export default function ManageUsers() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState(DEFAULT_USERS);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${token || "demo-jwt-token-123"}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.users) && json.users.length > 0) {
            const mapped = json.users.map((u) => ({
              id: u._id || u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              status: u.isActive === false ? "Suspended" : "Active",
              city: u.city || "Nashik",
            }));
            setUsers(mapped);
            localStorage.setItem("bds_admin_users", JSON.stringify(mapped));
            return;
          }
        }
      } catch (err) {}

      const cached = localStorage.getItem("bds_admin_users");
      if (cached) {
        try { setUsers(JSON.parse(cached)); } catch (e) {}
      } else {
        localStorage.setItem("bds_admin_users", JSON.stringify(DEFAULT_USERS));
      }
    };

    fetchUsers();
  }, [token]);

  const toggleStatus = async (id) => {
    let nextStatus = "Active";
    const updated = users.map((u) => {
      if (u.id === id) {
        nextStatus = u.status === "Active" ? "Suspended" : "Active";
        showToast(`User ${u.name} status updated to: ${nextStatus}`, "info");
        return { ...u, status: nextStatus };
      }
      return u;
    });

    setUsers(updated);
    localStorage.setItem("bds_admin_users", JSON.stringify(updated));

    try {
      await fetch(`/api/admin/users/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
      });
    } catch (e) {}
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Administration</span>
          <h1 className="section-title">Manage System Users</h1>
          <p className="section-desc">
            Search, filter by access role, and toggle account activation permissions.
          </p>
        </div>

        <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
          <div style={{ maxWidth: "400px" }}>
            <input
              type="text"
              placeholder="Search by name, email, or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-control"
            />
          </div>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>System Role</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.id}</strong></td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === "admin" ? "badge-danger" : u.role === "donor" ? "badge-primary" : u.role === "bloodbank" ? "badge-warning" : "badge-info"}`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td>{u.city}</td>
                    <td>
                      <span className={`badge ${u.status === "Active" ? "badge-success" : "badge-neutral"}`}>
                        {u.status}
                      </span>
                    </td>
                    <td>
                      {u.role !== "admin" && (
                        <button
                          onClick={() => toggleStatus(u.id)}
                          className="btn btn-outline btn-sm"
                        >
                          {u.status === "Active" ? "Suspend" : "Activate"}
                        </button>
                      )}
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
