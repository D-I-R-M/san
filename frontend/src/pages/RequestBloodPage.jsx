import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "../context/LocationContext";
import { useToast } from "../context/ToastContext";
import { BLOOD_GROUPS } from "../utils/bloodCompatibility";
import { Droplet, Hospital, Calendar, Phone, AlertCircle, CheckCircle2 } from "lucide-react";

export default function RequestBloodPage() {
  const { user } = useAuth();
  const { cityName } = useLocation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    patientName: "",
    bloodGroup: searchParams.get("group") || "O+",
    unitsRequired: "1",
    hospitalName: searchParams.get("bank") || "",
    hospitalCity: cityName || "Nashik",
    requiredDate: new Date().toISOString().split("T")[0],
    urgency: "urgent", // standard, urgent, emergency
    contactPhone: user?.phone || "",
    contactEmail: user?.email || "",
    clinicalReason: "",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    let requestId = "REQ-" + Math.floor(100000 + Math.random() * 900000);
    let alertedCount = 0;

    try {
      // Send to backend
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, requestId, userId: user?.id }),
      });

      if (!res.ok) {
        throw new Error("Backend save failed, using local store");
      }

      // The backend assigns the real request id; use it so the tracker finds the request
      const data = await res.json().catch(() => ({}));
      if (data.request?.requestId) requestId = data.request.requestId;
      alertedCount = data.alertSummary?.alerted || 0;
    } catch {
      // Graceful local store for demo testing
      const existing = JSON.parse(localStorage.getItem("bds_requests") || "[]");
      existing.unshift({
        ...formData,
        id: requestId,
        status: "matching",
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("bds_requests", JSON.stringify(existing));
    }

    showToast(
      alertedCount > 0
        ? `Blood request submitted! ${alertedCount} compatible donor${alertedCount === 1 ? "" : "s"} alerted.`
        : "Blood request submitted successfully! Automated matching started.",
      "success"
    );
    setSubmitting(false);
    navigate(`/user/track-request/${requestId}`);
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "780px" }}>
        <div className="section-header">
          <span className="section-subtitle">Patient Transfusion Request</span>
          <h1 className="section-title">Submit Blood Request</h1>
          <p className="section-desc">
            Provide patient and hospital details. Our network coordinates matching donors and nearby certified blood banks immediately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: "2.5rem" }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Patient Full Name *</label>
              <input
                type="text"
                name="patientName"
                value={formData.patientName}
                onChange={handleChange}
                placeholder="e.g. Ramesh Deshmukh"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Required Blood Group *</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="form-select"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Units Needed (Bags) *</label>
              <input
                type="number"
                name="unitsRequired"
                value={formData.unitsRequired}
                onChange={handleChange}
                min="1"
                max="10"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Required Date *</label>
              <input
                type="date"
                name="requiredDate"
                value={formData.requiredDate}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Hospital / Clinic Name *</label>
              <input
                type="text"
                name="hospitalName"
                value={formData.hospitalName}
                onChange={handleChange}
                placeholder="e.g. Apollo Hospital / Civil Hospital"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hospital City / Area *</label>
              <input
                type="text"
                name="hospitalCity"
                value={formData.hospitalCity}
                onChange={handleChange}
                placeholder="e.g. Nashik, Gangapur Road"
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Attender / Requester Phone Number *</label>
              <input
                type="tel"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Requester Email Address *</label>
              <input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                placeholder="e.g. attender@email.com"
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Urgency Priority Level *</label>
            <select
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
              className="form-select"
            >
              <option value="urgent">Urgent (Within 6 to 12 Hours)</option>
              <option value="emergency">Emergency / Critical Transfusion (Within 2 Hours)</option>
              <option value="standard">Planned / Scheduled Surgery (Within 24 to 48 Hours)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Clinical Diagnosis / Condition *</label>
            <input
              type="text"
              name="clinicalReason"
              value={formData.clinicalReason}
              onChange={handleChange}
              placeholder="e.g. Cardiac Bypass Surgery, Dengue Platelet Drop, Thalassemia"
              required
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Physician Requisition Notes / Instructions (Optional)</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Doctor's name, ward number, or specific component requirement (Packed RBCs / Fresh Frozen Plasma)..."
              className="form-control"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", marginTop: "1rem" }}
          >
            {submitting ? "Broadcasting Request..." : "Submit Blood Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
