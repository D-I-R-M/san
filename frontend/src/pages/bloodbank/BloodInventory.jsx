import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Package, Plus, Minus, Edit, CheckCircle, AlertTriangle, X, RefreshCw } from "lucide-react";

const DEFAULT_INVENTORY = [
  { group: "A+", available: 22, reserved: 4 },
  { group: "A-", available: 8, reserved: 1 },
  { group: "B+", available: 31, reserved: 5 },
  { group: "B-", available: 3, reserved: 2 },
  { group: "AB+", available: 16, reserved: 2 },
  { group: "AB-", available: 2, reserved: 1 },
  { group: "O+", available: 28, reserved: 6 },
  { group: "O-", available: 5, reserved: 3 },
];

export default function BloodInventory() {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [inventory, setInventory] = useState(DEFAULT_INVENTORY);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [deltaUnits, setDeltaUnits] = useState(1);
  const [actionType, setActionType] = useState("add"); // add or deduct

  // Load inventory from Backend API (MongoDB) or LocalStorage fallback
  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/inventory");
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.inventory) && data.inventory.length > 0) {
          const mapped = data.inventory.map((item) => ({
            group: item.bloodGroup,
            available: item.availableUnits,
            reserved: item.reservedUnits,
          }));
          setInventory(mapped);
          localStorage.setItem("bds_inventory", JSON.stringify(mapped));
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      // Backend not running / offline -> use browser persistence
    }

    const cached = localStorage.getItem("bds_inventory");
    if (cached) {
      try {
        setInventory(JSON.parse(cached));
      } catch (e) {
        setInventory(DEFAULT_INVENTORY);
      }
    } else {
      localStorage.setItem("bds_inventory", JSON.stringify(DEFAULT_INVENTORY));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const getStatus = (units) => {
    if (units < 5) return "Critical";
    if (units < 10) return "Low Stock";
    return "Available";
  };

  const handleUpdateStock = async (e) => {
    e.preventDefault();
    if (!selectedGroup) return;

    const delta = parseInt(deltaUnits, 10);
    if (isNaN(delta) || delta <= 0) {
      showToast("Please enter a valid positive number of units.", "error");
      return;
    }

    const newAvail =
      actionType === "add"
        ? selectedGroup.available + delta
        : Math.max(0, selectedGroup.available - delta);

    // 1. Optimistically update UI and browser persistence so refresh preserves changes
    const updated = inventory.map((item) => {
      if (item.group === selectedGroup.group) {
        return { ...item, available: newAvail };
      }
      return item;
    });
    setInventory(updated);
    localStorage.setItem("bds_inventory", JSON.stringify(updated));

    // 2. Persist to MongoDB via Backend API
    try {
      await fetch("/api/inventory", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
        body: JSON.stringify({
          bloodGroup: selectedGroup.group,
          availableUnits: newAvail,
          reservedUnits: selectedGroup.reserved,
          deltaUnits: delta,
          actionType: actionType,
        }),
      });
    } catch (err) {
      // Seamlessly handled by localStorage
    }

    showToast(
      `Inventory updated: ${actionType === "add" ? "Added" : "Deducted"} ${delta} units for ${selectedGroup.group}`,
      "success"
    );
    setSelectedGroup(null);
    setDeltaUnits(1);
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "920px" }}>
        <div className="section-header">
          <span className="section-subtitle">Real-Time Cold Storage</span>
          <h1 className="section-title">Blood Inventory Management</h1>
          <p className="section-desc">
            Monitor and adjust available and reserved whole blood and red cell units across all standard blood types.
          </p>
        </div>

        <div className="card" style={{ padding: "1.5rem" }}>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Available Units</th>
                  <th>Reserved Units</th>
                  <th>Total Physical Units</th>
                  <th>Stock Health Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const status = getStatus(item.available);
                  return (
                    <tr key={item.group}>
                      <td><span className="blood-badge">{item.group}</span></td>
                      <td><strong style={{ fontSize: "1.05rem" }}>{item.available} Units</strong></td>
                      <td>{item.reserved} Units</td>
                      <td><strong>{item.available + item.reserved} Units</strong></td>
                      <td>
                        <span className={`badge ${status === "Critical" ? "badge-danger" : status === "Low Stock" ? "badge-warning" : "badge-success"}`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => {
                            setSelectedGroup(item);
                            setActionType("add");
                          }}
                          className="btn btn-outline btn-sm"
                          style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
                        >
                          <Edit size={14} /> Adjust Stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Adjust Stock Modal */}
        {selectedGroup && (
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
            <div className="card" style={{ maxWidth: "460px", width: "100%", padding: "2rem", position: "relative" }}>
              <button
                onClick={() => setSelectedGroup(null)}
                style={{ position: "absolute", top: "15px", right: "15px", background: "none", border: "none", cursor: "pointer" }}
              >
                <X size={20} color="#64748B" />
              </button>

              <h3 style={{ fontSize: "1.25rem", color: "var(--secondary)", marginBottom: "0.5rem" }}>
                Adjust {selectedGroup.group} Inventory
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
                Current Available: <strong>{selectedGroup.available} Units</strong>
              </p>

              <form onSubmit={handleUpdateStock}>
                <div className="form-group">
                  <label className="form-label">Action Type</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => setActionType("add")}
                      className={`btn btn-sm ${actionType === "add" ? "btn-primary" : "btn-outline"}`}
                    >
                      <Plus size={14} /> Add Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setActionType("deduct")}
                      className={`btn btn-sm ${actionType === "deduct" ? "btn-primary" : "btn-outline"}`}
                    >
                      <Minus size={14} /> Deduct / Issue Stock
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Number of Units *</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={deltaUnits}
                    onChange={(e) => setDeltaUnits(e.target.value)}
                    required
                    className="form-control"
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
                  Save Stock Update
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
