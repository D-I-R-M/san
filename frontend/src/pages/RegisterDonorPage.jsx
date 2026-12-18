import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BLOOD_GROUPS } from "../utils/bloodCompatibility";
import { Heart, ShieldCheck, User, Phone, Mail, MapPin, Calendar, Check } from "lucide-react";

export default function RegisterDonorPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    age: "",
    gender: "male",
    bloodGroup: "O+",
    city: "Nashik",
    area: "",
    weight: "65",
    lastDonationDate: "",
    isAvailable: true,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (parseInt(formData.age, 10) < 18) {
      showToast("You must be at least 18 years old to register as a donor.", "error");
      return;
    }

    if (parseFloat(formData.weight) < 50) {
      showToast("Minimum body weight for safe blood donation is 50 kg.", "error");
      return;
    }

    setLoading(true);
    const res = await register({
      ...formData,
      role: "donor",
      donationCount: 0,
    });
    setLoading(false);

    if (res.success) {
      showToast("Donor registration successful! Welcome to the life saver community.", "success");
      navigate("/donor/dashboard");
    } else {
      showToast(res.message || "Registration failed. Please verify your details.", "error");
    }
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "760px" }}>
        <div className="section-header">
          <span className="section-subtitle">Volunteer Onboarding</span>
          <h1 className="section-title">Donor Registration</h1>
          <p className="section-desc">
            Join thousands of registered heroes. Complete your donor profile to receive matching blood requisition alerts in your city.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: "2.5rem" }}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Rahul Sharma"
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

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">Age (Years) *</label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g. 22"
                min="18"
                max="65"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender *</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="form-select">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Weight (kg) *</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                min="50"
                max="250"
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Contact Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9823012345"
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
                placeholder="e.g. rahul@example.com"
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
                placeholder="e.g. Nashik"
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
                placeholder="e.g. College Road / Gangapur"
                required
                className="form-control"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Last Blood Donation Date (If any)</label>
              <input
                type="date"
                name="lastDonationDate"
                value={formData.lastDonationDate}
                onChange={handleChange}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Account Password *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create secure password"
                required
                className="form-control"
              />
            </div>
          </div>

          {/* Availability Toggle */}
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
              <strong style={{ color: "var(--secondary)" }}>Available for Urgent Calls:</strong>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                You can turn this off any time from your dashboard.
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
                {formData.isAvailable ? "AVAILABLE" : "UNAVAILABLE"}
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={{ width: "100%" }}
          >
            {loading ? "Registering..." : "Complete Donor Registration"}
          </button>
        </form>
      </div>
    </div>
  );
}
