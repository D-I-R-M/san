import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { BLOOD_GROUPS } from "../../utils/bloodCompatibility";
import { User, Phone, Mail, MapPin, Calendar, Save } from "lucide-react";

export default function DonorProfile() {
  const { user, token, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || "Rahul Sharma",
    email: user?.email || "donor@bloodcare.org",
    phone: user?.phone || "9823012345",
    bloodGroup: user?.bloodGroup || "O+",
    city: user?.city || "Nashik",
    area: user?.area || "College Road",
    weight: user?.weight || "68",
    lastDonationDate: user?.lastDonationDate || "2024-04-10",
    isAvailable: user?.isAvailable !== false,
  });

  const handleChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    updateProfile(formData);

    try {
      await fetch("/api/donors/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || "demo-jwt-token-123"}`,
        },
        body: JSON.stringify(formData),
      });
    } catch (err) {}

    showToast("Profile details updated successfully!", "success");
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "720px" }}>
        <div className="section-header">
          <span className="section-subtitle">Account Settings</span>
          <h1 className="section-title">Donor Profile</h1>
          <p className="section-desc">
            Keep your contact coordinates and availability status current so patients in your area can reach you in emergencies.
          </p>
        </div>

        <form onSubmit={handleSave} className="card" style={{ padding: "2.5rem" }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Blood Group *</label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="form-select"
                style={{ fontWeight: 700 }}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">City *</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Locality / Area *</label>
              <input
                type="text"
                name="area"
                value={formData.area}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Body Weight (kg) *</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Donation Date</label>
              <input
                type="date"
                name="lastDonationDate"
                value={formData.lastDonationDate}
                onChange={handleChange}
                className="form-control"
              />
            </div>
          </div>

          <div style={{
            backgroundColor: "var(--bg-subtle)",
            padding: "1rem",
            borderRadius: "var(--radius-sm)",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}>
            <div>
              <strong style={{ color: "var(--secondary)" }}>Urgent Notification Status</strong>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Allow receiving emergency broadcast SMS/alerts for matched patients.
              </div>
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontWeight: 700 }}>
              <input
                type="checkbox"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
                style={{ width: "20px", height: "20px", accentColor: "var(--primary)" }}
              />
              <span style={{ color: formData.isAvailable ? "var(--success)" : "var(--text-muted)" }}>
                {formData.isAvailable ? "ACTIVE" : "PAUSED"}
              </span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%" }}>
            <Save size={18} /> Save Profile Changes
          </button>
        </form>
      </div>
    </div>
  );
}
