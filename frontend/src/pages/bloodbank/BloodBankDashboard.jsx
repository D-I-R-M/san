import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Building2, Droplet, AlertTriangle, CheckCircle2, Plus, ArrowRight, Package } from "lucide-react";

const DEFAULT_INVENTORY = [
  { group: "A+", available: 22, reserved: 4, status: "Available" },
  { group: "A-", available: 8, reserved: 1, status: "Low Stock" },
  { group: "B+", available: 31, reserved: 5, status: "Available" },
  { group: "B-", available: 3, reserved: 2, status: "Critical" },
  { group: "AB+", available: 16, reserved: 2, status: "Available" },
  { group: "AB-", available: 2, reserved: 1, status: "Critical" },
  { group: "O+", available: 28, reserved: 6, status: "Available" },
  { group: "O-", available: 5, reserved: 3, status: "Critical" },
];

export default function BloodBankDashboard() {
  const { user } = useAuth();
  const [inventorySummary, setInventorySummary] = useState(DEFAULT_INVENTORY);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await fetch("/api/inventory");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.inventory) && json.inventory.length > 0) {
            const mapped = json.inventory.map((item) => {
              const avail = item.availableUnits || 0;
              const status = avail < 5 ? "Critical" : avail < 10 ? "Low Stock" : "Available";
              return {
                group: item.bloodGroup,
                available: avail,
                reserved: item.reservedUnits || 0,
                status,
              };
            });
            setInventorySummary(mapped);
            return;
          }
        }
      } catch (e) {}

      const cached = localStorage.getItem("bds_inventory");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setInventorySummary(parsed.map((item) => ({
            ...item,
            status: item.available < 5 ? "Critical" : item.available < 10 ? "Low Stock" : "Available",
          })));
        } catch (e) {}
      }
    };

    fetchStock();
  }, []);

  const totalAvailable = inventorySummary.reduce((acc, curr) => acc + curr.available, 0);
  const totalReserved = inventorySummary.reduce((acc, curr) => acc + curr.reserved, 0);
  const criticalCount = inventorySummary.filter(i => i.status === "Critical").length;

  return (
    <div className="section-padding">
      <div className="container">
        {/* Header */}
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
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <Building2 size={24} color="var(--primary)" />
              <h1 style={{ fontSize: "1.85rem", color: "var(--secondary)" }}>
                {user?.name || "Nashik Red Cross Blood Centre"}
              </h1>
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
              Authorized Transfusion Center Dashboard • License: SBTC/MH/NSK/042
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <Link to="/bloodbank/inventory" className="btn btn-primary">
              <Package size={18} /> Manage Stock Inventory
            </Link>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid-3" style={{ marginBottom: "2.5rem" }}>
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--primary-light)", color: "var(--primary)", padding: "12px", borderRadius: "10px" }}>
                <Droplet size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--secondary)", lineHeight: 1.1 }}>
                  {totalAvailable} Units
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Ready Available Stock
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--warning-bg)", color: "var(--warning)", padding: "12px", borderRadius: "10px" }}>
                <AlertTriangle size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--warning)", lineHeight: 1.1 }}>
                  {totalReserved} Units
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Reserved for Active Emergencies
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ background: "var(--danger-bg)", color: "var(--danger)", padding: "12px", borderRadius: "10px" }}>
                <AlertTriangle size={24} />
              </div>
              <div>
                <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--danger)", lineHeight: 1.1 }}>
                  3 Types
                </div>
                <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", fontWeight: 500 }}>
                  Critical Deficit Groups (B-, AB-, O-)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Inventory Table Preview */}
        <div className="card" style={{ padding: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)" }}>Current Inventory Breakdown</h2>
            <Link to="/bloodbank/inventory" className="btn btn-outline btn-sm">
              Update Stock Counts &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Available Units</th>
                  <th>Reserved Units</th>
                  <th>Total in Center</th>
                  <th>Stock Status</th>
                </tr>
              </thead>
              <tbody>
                {inventorySummary.map((item) => (
                  <tr key={item.group}>
                    <td><span className="blood-badge">{item.group}</span></td>
                    <td><strong>{item.available} Units</strong></td>
                    <td>{item.reserved} Units</td>
                    <td><strong>{item.available + item.reserved} Units</strong></td>
                    <td>
                      <span className={`badge ${item.status === "Critical" ? "badge-danger" : item.status === "Low Stock" ? "badge-warning" : "badge-success"}`}>
                        {item.status}
                      </span>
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
