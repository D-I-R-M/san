import React from "react";
import { Link } from "react-router-dom";
import { Droplet, Phone, Mail, MapPin, Heart, ShieldAlert } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: "#0F172A",
      color: "#94A3B8",
      borderTop: "1px solid #1E293B",
      marginTop: "auto"
    }}>
      {/* 24/7 Emergency Helpline Banner */}
      <div style={{
        backgroundColor: "#991B1B",
        color: "#ffffff",
        padding: "1rem 0"
      }}>
        <div className="container" style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Phone size={22} className="emergency-icon" />
            <div>
              <span style={{ fontWeight: 800, fontSize: "1.05rem", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                24/7 National Emergency Blood Helpline:
              </span>{" "}
              <strong style={{ fontSize: "1.2rem", letterSpacing: "1px" }}>1800-11-9999 / +91 98230 12345</strong>
            </div>
          </div>
          <Link
            to="/emergency-request"
            style={{
              backgroundColor: "#ffffff",
              color: "#991B1B",
              fontWeight: 800,
              padding: "6px 16px",
              borderRadius: "6px",
              fontSize: "0.85rem",
              textDecoration: "none"
            }}
          >
            DISPATCH EMERGENCY REQUEST
          </Link>
        </div>
      </div>

      <div className="container" style={{ padding: "3.5rem 1.25rem 2rem 1.25rem" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "2.5rem",
          marginBottom: "3rem"
        }}>
          {/* Col 1: Brand & Purpose */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
              <div style={{
                background: "var(--primary)",
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff"
              }}>
                <Droplet size={20} fill="#ffffff" />
              </div>
              <div style={{ fontWeight: 800, fontSize: "1.25rem", color: "#ffffff" }}>
                Blood<span style={{ color: "var(--primary)" }}>Care</span>
              </div>
            </div>
            <p style={{ fontSize: "0.9rem", lineHeight: "1.6", marginBottom: "1.25rem" }}>
              A unified digital healthcare platform connecting voluntary donors, patients, and certified blood banks in real time with smart compatibility matching.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.85rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <MapPin size={16} color="var(--primary)" />
                <span>Central Medical Complex, Nashik, India</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Mail size={16} color="var(--primary)" />
                <span>support@bloodcare.org</span>
              </div>
            </div>
          </div>

          {/* Col 2: Public Services */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: "1rem", marginBottom: "1.2rem", fontWeight: 700 }}>
              Donor Services
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem" }}>
              <li><Link to="/register-donor" style={{ color: "#94A3B8" }}>Register as a Donor</Link></li>
              <li><Link to="/eligibility-checker" style={{ color: "#94A3B8" }}>Eligibility Test</Link></li>
              <li><Link to="/why-donate" style={{ color: "#94A3B8" }}>Why Donate Blood</Link></li>
              <li><Link to="/process" style={{ color: "#94A3B8" }}>Donation Process Guide</Link></li>
              <li><Link to="/blood-groups" style={{ color: "#94A3B8" }}>Blood Compatibility Matrix</Link></li>
            </ul>
          </div>

          {/* Col 3: Patients & Hospitals */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: "1rem", marginBottom: "1.2rem", fontWeight: 700 }}>
              Need Blood?
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem" }}>
              <li><Link to="/find-blood" style={{ color: "#94A3B8" }}>Search Blood Stock</Link></li>
              <li><Link to="/find-donors" style={{ color: "#94A3B8" }}>Search Nearby Donors</Link></li>
              <li><Link to="/request-blood" style={{ color: "#94A3B8" }}>Submit Blood Request</Link></li>
              <li><Link to="/emergency-request" style={{ color: "#EF4444", fontWeight: 600 }}>Emergency Transfusion</Link></li>
              <li><Link to="/blood-banks" style={{ color: "#94A3B8" }}>Authorized Blood Banks</Link></li>
              <li><Link to="/hospitals" style={{ color: "#94A3B8" }}>Partner Hospitals</Link></li>
            </ul>
          </div>

          {/* Col 4: Quick Portals & College Info */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: "1rem", marginBottom: "1.2rem", fontWeight: 700 }}>
              Portals & College Info
            </h4>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.9rem" }}>
              <li><Link to="/login" style={{ color: "#94A3B8" }}>Sign In to Portal</Link></li>
              <li><Link to="/about" style={{ color: "#94A3B8" }}>About This Project</Link></li>
              <li><Link to="/faq" style={{ color: "#94A3B8" }}>Frequently Asked Questions</Link></li>
              <li><Link to="/contact" style={{ color: "#94A3B8" }}>Contact & Grievances</Link></li>
            </ul>
            <div style={{
              marginTop: "1.2rem",
              padding: "10px 12px",
              background: "#1E293B",
              borderRadius: "8px",
              fontSize: "0.8rem",
              lineHeight: 1.4
            }}>
              <strong>Web Technology College Project</strong>
              <div style={{ color: "#64748B", marginTop: "2px" }}>B.Tech / B.E. Computer Science & IT</div>
            </div>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div style={{
          borderTop: "1px solid #1E293B",
          paddingTop: "1.5rem",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          fontSize: "0.825rem"
        }}>
          <div>
            &copy; {new Date().getFullYear()} BloodCare Management System. Built for academic demonstration.
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#64748B" }}>
            <ShieldAlert size={14} />
            <span>Final donor eligibility is always subject to licensed medical screening.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
