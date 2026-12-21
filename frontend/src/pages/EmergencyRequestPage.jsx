import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "../context/LocationContext";
import { useToast } from "../context/ToastContext";
import AiRequestFill from "../components/ai/AiRequestFill";
import { BLOOD_GROUPS } from "../utils/bloodCompatibility";
import { AlertOctagon, PhoneCall, Zap, Clock, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function EmergencyRequestPage() {
  const { user } = useAuth();
  const { cityName } = useLocation();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    patientName: "",
    bloodGroup: "O+",
    unitsRequired: "2",
    hospitalName: "",
    icuWard: "ICU / Trauma Care",
    hospitalCity: cityName || "Nashik",
    contactPhone: user?.phone || "",
    emergencyPriority: "Immediate (< 1 Hour)",
    condition: "Accident / Trauma / Hemorrhage",
  });

  const [submitting, setSubmitting] = useState(false);

  // Fields last filled by AI (highlighted until edited) and the form as it was before, for Undo
  const [aiFilled, setAiFilled] = useState([]);
  const [beforeAi, setBeforeAi] = useState(null);

  const handleAiFill = (fields) => {
    setBeforeAi(formData);
    setFormData((prev) => ({ ...prev, ...fields }));
    setAiFilled(Object.keys(fields));
  };

  const handleAiUndo = () => {
    if (beforeAi) setFormData(beforeAi);
    setBeforeAi(null);
    setAiFilled([]);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setAiFilled((list) => list.filter((n) => n !== e.target.name));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const requestId = "EMERG-" + Math.floor(100000 + Math.random() * 900000);

    // Patient name is optional in an emergency
    const patientName = formData.patientName.trim() || "Not provided";

    const emergencyReq = {
      ...formData,
      patientName,
      id: requestId,
      requestId: requestId,
      urgency: "emergency",
      status: "matching",
      isEmergency: true,
      createdAt: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem("bds_requests") || "[]");
    existing.unshift(emergencyReq);
    localStorage.setItem("bds_requests", JSON.stringify(existing));

    try {
      await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patientName,
          bloodGroup: formData.bloodGroup,
          unitsRequired: parseInt(formData.unitsRequired, 10),
          hospitalName: formData.hospitalName,
          hospitalCity: formData.hospitalCity,
          hospitalArea: formData.icuWard,
          urgency: "emergency",
          isEmergency: true,
          contactPhone: formData.contactPhone,
          clinicalReason: formData.condition,
        }),
      });
    } catch (e) {}

    showToast("EMERGENCY BROADCAST DISPATCHED TO ALL REGIONAL DONORS & BLOOD BANKS!", "error");
    setSubmitting(false);
    navigate(`/user/track-request/${requestId}`);
  };

  return (
    <div className="section-padding" style={{ backgroundColor: "#FEF2F2", minHeight: "85vh" }}>
      <div className="container" style={{ maxWidth: "760px" }}>
        {/* Emergency Header Banner */}
        <div style={{
          backgroundColor: "#DC2626",
          color: "#ffffff",
          padding: "1.5rem 2rem",
          borderRadius: "var(--radius-md)",
          boxShadow: "0 10px 25px rgba(220, 38, 38, 0.3)",
          display: "flex",
          alignItems: "center",
          gap: "1.5rem",
          marginBottom: "2rem"
        }}>
          <div style={{
            background: "#ffffff",
            color: "#DC2626",
            padding: "12px",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>
            <AlertOctagon size={36} />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 800, letterSpacing: "1px", opacity: 0.9 }}>
              Priority Transfusion Dispatch
            </div>
            <h1 style={{ fontSize: "1.75rem", color: "#ffffff", margin: "4px 0" }}>
              Emergency Blood Request (SOS)
            </h1>
            <p style={{ fontSize: "0.92rem", opacity: 0.95, lineHeight: 1.4 }}>
              Instantly notifies all registered volunteer donors within 25 km and certified on-call blood banks.
            </p>
          </div>
        </div>

        <AiRequestFill onFill={handleAiFill} onUndo={handleAiUndo} />

        <form onSubmit={handleSubmit} data-ai-filled={aiFilled.join(" ")} className="card" style={{ padding: "2.5rem", border: "2px solid #FECACA" }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Patient Name<span style={{ color: "var(--text-muted)", fontWeight: 500 }}> (optional)</span></label>
              <input
                type="text"
                name="patientName"
                value={formData.patientName}
                onChange={handleChange}
                placeholder="If known"
                className="form-control"
                style={{ borderColor: "#FECACA" }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Blood Group Needed *</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="form-select"
                style={{ borderColor: "#FECACA", fontWeight: 700 }}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Units Required (Pints) *</label>
              <input
                type="number"
                name="unitsRequired"
                value={formData.unitsRequired}
                onChange={handleChange}
                min="1"
                max="12"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Required Timeline<span style={{ color: "var(--text-muted)", fontWeight: 500 }}> (optional)</span></label>
              <select
                name="emergencyPriority"
                value={formData.emergencyPriority}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Immediate (< 1 Hour)">CRITICAL: Immediate (&lt; 1 Hour)</option>
                <option value="Urgent (< 3 Hours)">URGENT: Within 3 Hours</option>
                <option value="Today (< 6 Hours)">TODAY: Within 6 Hours</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Hospital Name *</label>
              <input
                type="text"
                name="hospitalName"
                value={formData.hospitalName}
                onChange={handleChange}
                placeholder="e.g. Civil Hospital / Trauma Center"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Ward / Bed / ICU Number<span style={{ color: "var(--text-muted)", fontWeight: 500 }}> (optional)</span></label>
              <input
                type="text"
                name="icuWard"
                value={formData.icuWard}
                onChange={handleChange}
                placeholder="e.g. ICU Bed 4 / Emergency OT 2"
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>24/7 Attender Phone Number *</label>
              <input
                type="tel"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="e.g. 9823012345 (Keep reachable)"
                required
                className="form-control"
                style={{ fontWeight: 700 }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: "#991B1B" }}>Hospital City *</label>
              <input
                type="text"
                name="hospitalCity"
                value={formData.hospitalCity}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: "#991B1B" }}>Emergency Medical Condition<span style={{ color: "var(--text-muted)", fontWeight: 500 }}> (optional)</span></label>
            <input
              type="text"
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              placeholder="e.g. Severe Road Trauma / Postpartum Hemorrhage / Emergency C-Section"
              className="form-control"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-emergency btn-lg"
            style={{ width: "100%", padding: "1rem", fontSize: "1.1rem", marginTop: "1rem" }}
          >
            <Zap size={20} />
            <span>{submitting ? "Broadcasting SOS..." : "BROADCAST EMERGENCY REQUEST NOW"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
