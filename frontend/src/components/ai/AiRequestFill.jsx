import React, { useState } from "react";
import { Sparkles, Undo2 } from "lucide-react";
import AiSourceNote from "./AiSourceNote";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Emergency form field name -> how we describe it to the user
const FIELD_LABELS = {
  patientName: "patient name",
  bloodGroup: "blood group",
  unitsRequired: "units",
  hospitalName: "hospital",
  hospitalCity: "city",
  icuWard: "ward",
  contactPhone: "phone",
  condition: "condition",
  emergencyPriority: "timeline",
};

const EXAMPLE =
  "Patient Sunil Pawar needs 3 units O negative within 2 hours at Civil Hospital Nashik, ICU bed 4, road accident. Call 98230 12345";

// Paste or type the emergency in one message; AI fills the form fields below it.
// onFill receives only the fields it found (emergency form field names); onUndo restores the form.
export default function AiRequestFill({ onFill, onUndo }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);

  const fill = async () => {
    if (text.trim().length < 5 || loading) return;
    setLoading(true);
    setError("");
    setStatus(null);
    try {
      const res = await fetch("/api/ai/parse-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "Could not read the message.");
      const r = data.result;
      const fields = {};
      if (r.patientName) fields.patientName = r.patientName;
      if (BLOOD_GROUPS.includes(r.bloodGroup)) fields.bloodGroup = r.bloodGroup;
      if (r.unitsRequired > 0) fields.unitsRequired = String(r.unitsRequired);
      if (r.hospitalName) fields.hospitalName = r.hospitalName;
      if (r.hospitalCity) fields.hospitalCity = r.hospitalCity;
      if (r.ward) fields.icuWard = r.ward;
      if (r.contactPhone) fields.contactPhone = r.contactPhone;
      if (r.condition) fields.condition = r.condition;
      if (r.priority) fields.emergencyPriority = r.priority;

      if (Object.keys(fields).length === 0) {
        setError("Couldn't find any details in that message. Add the blood group, hospital and a phone number, or fill the form by hand.");
        return;
      }
      onFill(fields);
      setStatus({ filled: Object.keys(fields).map((k) => FIELD_LABELS[k]), missing: r.missing || [], source: data.source });
    } catch (err) {
      setError(err.message || "Could not reach the server. Please fill the form by hand.");
    } finally {
      setLoading(false);
    }
  };

  const undo = () => {
    onUndo();
    setStatus(null);
  };

  return (
    <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem", border: "1px dashed var(--primary)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.5rem" }}>
        <Sparkles size={18} color="var(--primary)" />
        <strong style={{ color: "var(--secondary)" }}>Fast fill with AI</strong>
      </div>
      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
        Paste a WhatsApp message or describe the emergency in one go. AI fills the form below and highlights what it filled.
        Check every field before sending.{" "}
        <button
          type="button"
          onClick={() => setText(EXAMPLE)}
          style={{ background: "none", border: "none", padding: 0, color: "var(--primary)", fontWeight: 700, cursor: "pointer", fontSize: "inherit" }}
        >
          Try an example
        </button>
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) fill();
        }}
        rows={3}
        maxLength={1500}
        className="form-control"
        placeholder="e.g. Need 2 units B+ at Apollo Hospital Nashik for Ramesh Patil, contact 9876543210"
      />
      <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "0.75rem" }}>
        <button type="button" onClick={fill} disabled={loading || text.trim().length < 5} className="btn btn-primary btn-sm">
          <Sparkles size={14} /> {loading ? "Reading…" : "Fill form with AI"}
        </button>
        {status && (
          <button type="button" onClick={undo} className="btn btn-outline btn-sm">
            <Undo2 size={14} /> Undo
          </button>
        )}
        <span style={{ fontSize: "0.75rem", color: "var(--text-light)" }}>Ctrl + Enter</span>
      </div>

      {error && <div className="alert alert-danger" style={{ marginTop: "0.75rem" }}>{error}</div>}
      {status && (
        <div style={{ marginTop: "0.75rem", fontSize: "0.875rem" }}>
          <div style={{ color: "var(--success)", fontWeight: 700 }}>Filled: {status.filled.join(", ")}.</div>
          {status.missing.length > 0 && (
            <div style={{ color: "var(--warning)", fontWeight: 600 }}>Still needed: {status.missing.join(", ")}.</div>
          )}
          <AiSourceNote source={status.source} aiText="Filled by AI (Claude). Check every field before sending." />
        </div>
      )}
    </div>
  );
}
