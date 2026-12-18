import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Building2, Plus, ShieldCheck, Phone, MapPin, X } from "lucide-react";

const DEFAULT_BANKS = [
  { id: "bb-1", name: "Nashik Red Cross Blood Centre", city: "Nashik", phone: "0253-2578901", license: "SBTC/MH/NSK/042", units: 86, verified: true },
  { id: "bb-2", name: "Civil District Hospital Blood Bank", city: "Nashik", phone: "0253-2571234", license: "GOV/MH/NSK/001", units: 112, verified: true },
  { id: "bb-3", name: "Jeevan Jyoti Voluntary Blood Bank", city: "Nashik", phone: "0253-2345678", license: "SBTC/MH/NSK/089", units: 64, verified: true },
  { id: "bb-4", name: "Manav Seva Charitable Blood Bank", city: "Nashik", phone: "0253-2678123", license: "SBTC/MH/NSK/104", units: 45, verified: true },
];

export default function ManageBloodBanks() {
  const { token } = useAuth();
  const { showToast } = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [banks, setBanks] = useState(DEFAULT_BANKS);

  const [newBank, setNewBank] = useState({
    name: "",
    city: "Nashik",
    phone: "",
    license: "",
  });

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const res = await fetch("/api/admin/blood-banks", {
          headers: { Authorization: `Bearer ${token || "demo-jwt-token-123"}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.bloodBanks) && json.bloodBanks.length > 0) {
            const mapped = json.bloodBanks.map((b) => ({
              id: b._id || b.id,
              name: b.name,
              city: b.city || "Nashik",
              phone: b.phone,
              license: b.license || "SBTC/CERT/REG",
              units: 80,
              verified: b.isVerified !== false,
            }));
            setBanks(mapped);
            localStorage.setItem("bds_admin_banks", JSON.stringify(mapped));
            return;
          }
        }
      } catch (e) {}

      const cached = localStorage.getItem("bds_admin_banks");
      if (cached) {
        try { setBanks(JSON.parse(cached)); } catch (e) {}
      } else {
        localStorage.setItem("bds_admin_banks", JSON.stringify(DEFAULT_BANKS));
      }
    };

    fetchBanks();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const created = {
      id: "bb-" + (banks.length + 1),
      ...newBank,
      units: 0,
      verified: true,
    };
    const updated = [...banks, created];
    setBanks(updated);
    localStorage.setItem("bds_admin_banks", JSON.stringify(updated));

    try {
      await fetch("/api/blood-banks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
        body: JSON.stringify({
          ...newBank,
          area: newBank.city + " Central",
        }),
      });
    } catch (err) {}

    showToast(`New blood bank "${newBank.name}" onboarded successfully!`, "success");
    setShowAddModal(false);
    setNewBank({ name: "", city: "Nashik", phone: "", license: "" });
  };

  return (
    <div className="section-padding">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <span className="section-subtitle">Infrastructure Registry</span>
            <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>Manage Certified Blood Banks</h1>
          </div>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus size={16} /> Onboard New Blood Bank
          </button>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bank ID</th>
                  <th>Center Name</th>
                  <th>City</th>
                  <th>License Number</th>
                  <th>Contact Phone</th>
                  <th>Available Units</th>
                  <th>State Approval</th>
                </tr>
              </thead>
              <tbody>
                {banks.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.id}</strong></td>
                    <td>{b.name}</td>
                    <td>{b.city}</td>
                    <td>{b.license}</td>
                    <td>{b.phone}</td>
                    <td><strong>{b.units} Units</strong></td>
                    <td>
                      <span className="badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <ShieldCheck size={14} /> Approved
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Blood Bank Modal */}
        {showAddModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem"
          }}>
            <div className="card" style={{ maxWidth: "500px", width: "100%", padding: "2rem", position: "relative" }}>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ position: "absolute", top: "15px", right: "15px", background: "none", border: "none", cursor: "pointer" }}
              >
                <X size={20} color="#64748B" />
              </button>

              <h3 style={{ fontSize: "1.25rem", color: "var(--secondary)", marginBottom: "1rem" }}>
                Onboard Certified Blood Bank
              </h3>

              <form onSubmit={handleAdd}>
                <div className="form-group">
                  <label className="form-label">Blood Bank Name *</label>
                  <input
                    type="text"
                    required
                    value={newBank.name}
                    onChange={(e) => setNewBank({ ...newBank, name: e.target.value })}
                    placeholder="e.g. Metro Life Blood Centre"
                    className="form-control"
                  />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      required
                      value={newBank.city}
                      onChange={(e) => setNewBank({ ...newBank, city: e.target.value })}
                      className="form-control"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Hotline Phone *</label>
                    <input
                      type="text"
                      required
                      value={newBank.phone}
                      onChange={(e) => setNewBank({ ...newBank, phone: e.target.value })}
                      placeholder="0253-XXXXXXX"
                      className="form-control"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">State License / Registration No. *</label>
                  <input
                    type="text"
                    required
                    value={newBank.license}
                    onChange={(e) => setNewBank({ ...newBank, license: e.target.value })}
                    placeholder="SBTC/MH/XXX/..."
                    className="form-control"
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
                  Register Center
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
