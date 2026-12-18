import React, { useState } from "react";
import { BLOOD_GROUPS, isCompatible, COMPATIBILITY_MAP } from "../utils/bloodCompatibility";
import { Check, X } from "lucide-react";

export default function CompatibilityMatrix() {
  const [selectedGroup, setSelectedGroup] = useState("O+");
  const details = COMPATIBILITY_MAP[selectedGroup];

  return (
    <div className="card" style={{ padding: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <h3 style={{ fontSize: "1.3rem", color: "var(--secondary)" }}>Interactive Compatibility Grid</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Select a blood type to view who you can safely donate to and receive from.
          </p>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              onClick={() => setSelectedGroup(bg)}
              style={{
                background: selectedGroup === bg ? "var(--primary)" : "#ffffff",
                color: selectedGroup === bg ? "#ffffff" : "var(--secondary)",
                border: `1px solid ${selectedGroup === bg ? "var(--primary)" : "var(--border-color)"}`,
                borderRadius: "var(--radius-sm)",
                padding: "6px 12px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              {bg}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Group Highlight Card */}
      {details && (
        <div style={{
          backgroundColor: "var(--primary-light)",
          border: "1px solid var(--primary-subtle)",
          borderRadius: "var(--radius-md)",
          padding: "1.25rem",
          marginBottom: "2rem",
          display: "flex",
          gap: "1rem",
          alignItems: "flex-start"
        }}>
          <div style={{
            background: "var(--primary)",
            color: "#ffffff",
            width: "48px",
            height: "48px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.2rem",
            fontWeight: 800,
            flexShrink: 0
          }}>
            {selectedGroup}
          </div>
          <div>
            <h4 style={{ color: "var(--primary-dark)", fontSize: "1.05rem", marginBottom: "4px" }}>
              Blood Type {selectedGroup} Clinical Profile
            </h4>
            <p style={{ fontSize: "0.9rem", color: "var(--secondary)", marginBottom: "8px" }}>
              {details.description}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", fontSize: "0.85rem" }}>
              <div>
                <strong>Can donate red cells to:</strong>{" "}
                <span style={{ color: "var(--primary)", fontWeight: 700 }}>{details.canGiveTo.join(", ")}</span>
              </div>
              <div>
                <strong>Can receive red cells from:</strong>{" "}
                <span style={{ color: "var(--success)", fontWeight: 700 }}>{details.canReceiveFrom.join(", ")}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Cross Matrix Table */}
      <div className="table-responsive">
        <table className="data-table" style={{ textAlign: "center" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>Donor Type ↓ / Recipient Type →</th>
              {BLOOD_GROUPS.map((recipient) => (
                <th key={recipient} style={{ backgroundColor: selectedGroup === recipient ? "#FFE4E8" : undefined }}>
                  {recipient}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BLOOD_GROUPS.map((donor) => (
              <tr key={donor} style={{ backgroundColor: selectedGroup === donor ? "#FFF1F2" : undefined }}>
                <td style={{ textAlign: "left", fontWeight: 700 }}>
                  <span className="blood-badge">{donor}</span>
                </td>
                {BLOOD_GROUPS.map((recipient) => {
                  const compatible = isCompatible(donor, recipient);
                  return (
                    <td
                      key={recipient}
                      style={{
                        backgroundColor:
                          selectedGroup === donor || selectedGroup === recipient
                            ? compatible
                              ? "#ECFDF5"
                              : "#FEF2F2"
                            : undefined
                      }}
                    >
                      {compatible ? (
                        <span style={{ color: "#059669", display: "inline-flex", alignItems: "center" }}>
                          <Check size={18} strokeWidth={3} />
                        </span>
                      ) : (
                        <span style={{ color: "#CBD5E1", display: "inline-flex", alignItems: "center" }}>
                          <X size={16} />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}