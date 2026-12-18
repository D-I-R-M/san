import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useLocation } from "../context/LocationContext";
import { BLOOD_GROUPS } from "../utils/bloodCompatibility";
import LeafletMap from "../components/LeafletMap";
import {
  Heart,
  Droplet,
  Search,
  ShieldCheck,
  Clock,
  MapPin,
  Users,
  Building2,
  AlertTriangle,
  ArrowRight,
  Activity,
  Award,
  Sparkles,
  PhoneCall
} from "lucide-react";

export default function HomePage() {
  const { coordinates, cityName } = useLocation();

  // Initial stock summary counts for all 8 blood groups
  const stockSummary = [
    { group: "O+", units: 48, status: "Available" },
    { group: "O-", units: 12, status: "Low Stock" },
    { group: "A+", units: 52, status: "Available" },
    { group: "A-", units: 18, status: "Available" },
    { group: "B+", units: 64, status: "Available" },
    { group: "B-", units: 9,  status: "Critical" },
    { group: "AB+", units: 35, status: "Available" },
    { group: "AB-", units: 6,  status: "Critical" },
  ];

  // Verified blood banks preview markers near default city (Nashik region)
  const previewBloodBanks = [
    {
      id: "bb-1",
      lat: 19.9975,
      lng: 73.7898,
      name: "Nashik Red Cross Blood Centre",
      type: "bloodbank",
      badge: "BB",
      popupContent: `<strong>Nashik Red Cross Blood Centre</strong><br/>Units: 85 available<br/>Phone: 0253-2578901`,
    },
    {
      id: "bb-2",
      lat: 20.005,
      lng: 73.765,
      name: "Civil District Hospital Blood Bank",
      type: "hospital",
      badge: "H",
      popupContent: `<strong>Civil Hospital Blood Bank</strong><br/>24/7 Emergency Wing<br/>Phone: 0253-2571234`,
    },
    {
      id: "bb-3",
      lat: 19.975,
      lng: 73.815,
      name: "Jeevan Jyoti Voluntary Blood Bank",
      type: "bloodbank",
      badge: "BB",
      popupContent: `<strong>Jeevan Jyoti Blood Bank</strong><br/>Components & Platelets<br/>Phone: 0253-2345678`,
    },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section style={{
        background: "linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 50%, #F8FAFC 100%)",
        borderBottom: "1px solid var(--border-color)",
        padding: "4.5rem 0 3.5rem 0"
      }}>
        <div className="container">
          <div style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 0.8fr",
            gap: "3rem",
            alignItems: "center"
          }} className="hero-grid">
            <div>
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "var(--primary-subtle)",
                color: "var(--primary-dark)",
                padding: "6px 14px",
                borderRadius: "var(--radius-full)",
                fontSize: "0.825rem",
                fontWeight: 700,
                marginBottom: "1.25rem"
              }}>
                <Sparkles size={16} />
                <span>Smart Transfusion & Donor Matching Network</span>
              </div>

              <h1 style={{ fontSize: "2.8rem", color: "var(--secondary)", fontWeight: 800, lineHeight: 1.15, marginBottom: "1.25rem" }}>
                Give the Gift of Life. <br />
                <span style={{ color: "var(--primary)" }}>Donate Blood,</span> Save Lives.
              </h1>

              <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", lineHeight: 1.6, marginBottom: "2rem" }}>
                Connecting voluntary blood donors, verified blood banks, and patients in need across {cityName} and beyond. Real-time availability, compatibility scoring, and emergency dispatch.
              </p>

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "2rem" }}>
                <Link to="/find-blood" className="btn btn-primary btn-lg">
                  <Search size={18} />
                  <span>Find Blood Now</span>
                </Link>
                <Link to="/register-donor" className="btn btn-outline btn-lg">
                  <Heart size={18} />
                  <span>Become a Donor</span>
                </Link>
                <Link to="/emergency-request" className="btn btn-emergency btn-lg">
                  <AlertTriangle size={18} />
                  <span>Emergency Request</span>
                </Link>
              </div>

              {/* Quick stats pills */}
              <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", fontSize: "0.85rem", color: "var(--secondary)", fontWeight: 600 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <ShieldCheck size={18} color="var(--success)" />
                  <span>100% Verified Blood Banks</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Clock size={18} color="var(--primary)" />
                  <span>Sub-Minute Urgent Matching</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <MapPin size={18} color="var(--info)" />
                  <span>GPS Distance Tracking</span>
                </div>
              </div>
            </div>

            {/* Right Card: Quick Blood Search Widget */}
            <div className="card" style={{ padding: "2rem", boxShadow: "var(--shadow-lg)", border: "1px solid var(--border-color)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1.25rem" }}>
                <div style={{ background: "var(--primary)", color: "#fff", padding: "8px", borderRadius: "8px" }}>
                  <Droplet size={20} fill="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.2rem", color: "var(--secondary)" }}>Instant Blood Finder</h3>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Search real-time certified blood stock</div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Required Blood Group</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
                  {BLOOD_GROUPS.map((bg) => (
                    <Link
                      key={bg}
                      to={`/find-blood?group=${encodeURIComponent(bg)}`}
                      style={{
                        textAlign: "center",
                        padding: "8px 0",
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-color)",
                        borderRadius: "var(--radius-sm)",
                        fontWeight: 700,
                        color: "var(--secondary)",
                        fontSize: "0.9rem",
                        textDecoration: "none"
                      }}
                      className="bg-pill-hover"
                    >
                      {bg}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: "1rem" }}>
                <label className="form-label">Search Location</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="text"
                    defaultValue={cityName}
                    className="form-control"
                    placeholder="Enter city or locality..."
                  />
                  <Link to={`/find-blood?city=${encodeURIComponent(cityName)}`} className="btn btn-primary">
                    Search
                  </Link>
                </div>
              </div>

              <div style={{
                marginTop: "1.25rem",
                padding: "12px",
                backgroundColor: "var(--danger-bg)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--danger-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}>
                <div style={{ fontSize: "0.825rem", color: "var(--danger)", fontWeight: 600 }}>
                  Critical trauma or emergency patient?
                </div>
                <Link to="/emergency-request" style={{ fontSize: "0.825rem", color: "var(--danger)", fontWeight: 800 }}>
                  Post SOS &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE BLOOD STOCK TICKER */}
      <section style={{ backgroundColor: "#ffffff", borderBottom: "1px solid var(--border-color)", padding: "1.5rem 0" }}>
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Activity size={18} color="var(--primary)" />
              <strong style={{ fontSize: "0.95rem", color: "var(--secondary)" }}>Network Blood Stock Availability:</strong>
            </div>
            <Link to="/blood-banks" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              View all inventory &rarr;
            </Link>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
            gap: "12px"
          }}>
            {stockSummary.map((item) => (
              <div
                key={item.group}
                style={{
                  background: item.status === "Critical" ? "var(--danger-bg)" : "var(--bg-subtle)",
                  border: `1px solid ${item.status === "Critical" ? "var(--danger-border)" : "var(--border-color)"}`,
                  borderRadius: "var(--radius-md)",
                  padding: "10px 12px",
                  textAlign: "center"
                }}
              >
                <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--primary)" }}>{item.group}</div>
                <div style={{ fontSize: "0.825rem", fontWeight: 600, color: "var(--secondary)" }}>{item.units} Units</div>
                <div style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: item.status === "Critical" ? "var(--danger)" : item.status === "Low Stock" ? "var(--warning)" : "var(--success)"
                }}>
                  {item.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW THE SYSTEM WORKS */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Workflow</span>
            <h2 className="section-title">How BloodCare Works</h2>
            <p className="section-desc">
              Four streamlined steps bridging the gap between donors and patients in critical medical situations.
            </p>
          </div>

          <div className="grid-4">
            <div className="card card-hover" style={{ textAlign: "center" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                backgroundColor: "var(--primary-light)",
                color: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.25rem auto"
              }}>
                <Search size={26} />
              </div>
              <h4 style={{ marginBottom: "0.5rem" }}>1. Submit Request</h4>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                Patients or hospitals submit blood requirements with required blood group, units, and hospital address.
              </p>
            </div>

            <div className="card card-hover" style={{ textAlign: "center" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                backgroundColor: "var(--info-bg)",
                color: "var(--info)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.25rem auto"
              }}>
                <Users size={26} />
              </div>
              <h4 style={{ marginBottom: "0.5rem" }}>2. Smart Matching</h4>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                Our algorithm calculates biological compatibility and donor proximity within the city radius.
              </p>
            </div>

            <div className="card card-hover" style={{ textAlign: "center" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                backgroundColor: "var(--warning-bg)",
                color: "var(--warning)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.25rem auto"
              }}>
                <Building2 size={26} />
              </div>
              <h4 style={{ marginBottom: "0.5rem" }}>3. Bank Verification</h4>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                Authorized blood banks verify stock or voluntary donors confirm donation appointments.
              </p>
            </div>

            <div className="card card-hover" style={{ textAlign: "center" }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "12px",
                backgroundColor: "var(--success-bg)",
                color: "var(--success)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.25rem auto"
              }}>
                <Heart size={26} />
              </div>
              <h4 style={{ marginBottom: "0.5rem" }}>4. Life Saved</h4>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
                Safe transfusion is completed, donation history is updated, and certificates of appreciation are generated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PLATFORM STATISTICS */}
      <section style={{ backgroundColor: "#0F172A", color: "#ffffff", padding: "3.5rem 0" }}>
        <div className="container">
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "2rem",
            textAlign: "center"
          }}>
            <div>
              <div style={{ fontSize: "2.75rem", fontWeight: 800, color: "var(--primary-subtle)", lineHeight: 1.1 }}>
                2,450+
              </div>
              <div style={{ color: "#94A3B8", marginTop: "6px", fontWeight: 500 }}>Active Volunteer Donors</div>
            </div>
            <div>
              <div style={{ fontSize: "2.75rem", fontWeight: 800, color: "#ffffff", lineHeight: 1.1 }}>
                1,820+
              </div>
              <div style={{ color: "#94A3B8", marginTop: "6px", fontWeight: 500 }}>Blood Units Dispatched</div>
            </div>
            <div>
              <div style={{ fontSize: "2.75rem", fontWeight: 800, color: "var(--primary-subtle)", lineHeight: 1.1 }}>
                45+
              </div>
              <div style={{ color: "#94A3B8", marginTop: "6px", fontWeight: 500 }}>Certified Blood Banks</div>
            </div>
            <div>
              <div style={{ fontSize: "2.75rem", fontWeight: 800, color: "#10B981", lineHeight: 1.1 }}>
                5,460+
              </div>
              <div style={{ color: "#94A3B8", marginTop: "6px", fontWeight: 500 }}>Lives Impacted & Saved</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. NEARBY BLOOD BANKS WITH LEAFLET MAP */}
      <section className="section-padding" style={{ backgroundColor: "#ffffff" }}>
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Geo-Location Map</span>
            <h2 className="section-title">Nearby Certified Blood Banks</h2>
            <p className="section-desc">
              Interactive map displaying verified blood transfusion centers and partner hospitals around {cityName}.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "2rem", alignItems: "start" }} className="map-grid">
            <div>
              <LeafletMap
                center={[coordinates.lat, coordinates.lng]}
                zoom={13}
                markers={previewBloodBanks}
                radius={10}
                height="450px"
              />
            </div>

            <div>
              <h3 style={{ fontSize: "1.2rem", marginBottom: "1rem", color: "var(--secondary)" }}>
                Transfusion Centers in Your Vicinity
              </h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {previewBloodBanks.map((bb) => (
                  <div key={bb.id} className="card" style={{ padding: "1.2rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
                      <div>
                        <h4 style={{ fontSize: "1rem", color: "var(--secondary)", marginBottom: "4px" }}>
                          {bb.name}
                        </h4>
                        <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                          <MapPin size={14} color="var(--primary)" />
                          <span>Within 4.5 km of your location</span>
                        </div>
                      </div>
                      <span className="badge badge-success">Open 24/7</span>
                    </div>
                    <div style={{ marginTop: "10px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontSize: "0.825rem", color: "var(--secondary)", fontWeight: 600 }}>
                        All Blood Types Accepted
                      </div>
                      <Link to={`/blood-banks`} className="btn btn-outline btn-sm">
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <section style={{
        backgroundColor: "var(--primary)",
        color: "#ffffff",
        padding: "3.5rem 0",
        textAlign: "center"
      }}>
        <div className="container" style={{ maxWidth: "720px" }}>
          <h2 style={{ color: "#ffffff", fontSize: "2.2rem", marginBottom: "1rem", fontWeight: 800 }}>
            Be Someone's Lifeline Today
          </h2>
          <p style={{ fontSize: "1.1rem", opacity: 0.9, marginBottom: "2rem" }}>
            A single donation takes only 15 minutes of your time and can save up to three lives in emergency surgery, trauma, and pediatric care.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link to="/register-donor" className="btn btn-secondary btn-lg">
              Register as Donor
            </Link>
            <Link to="/eligibility-checker" className="btn btn-outline btn-lg" style={{ backgroundColor: "#ffffff", color: "var(--primary)" }}>
              Check Eligibility
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .map-grid { grid-template-columns: 1fr !important; }
        }
        .bg-pill-hover:hover {
          background-color: var(--primary-light) !important;
          border-color: var(--primary) !important;
          color: var(--primary) !important;
        }
      `}</style>
    </div>
  );
}
