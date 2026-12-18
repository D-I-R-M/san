import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  Heart, 
  Droplet, 
  Menu, 
  X, 
  User, 
  LogOut, 
  AlertOctagon, 
  ShieldCheck, 
  Building2, 
  Activity,
  ChevronDown
} from "lucide-react";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getDashboardPath = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "donor": return "/donor/dashboard";
      case "bloodbank": return "/bloodbank/dashboard";
      case "admin": return "/admin/dashboard";
      case "user":
      default: return "/user/dashboard";
    }
  };

  const getRoleLabel = () => {
    if (!user) return "";
    switch (user.role) {
      case "donor": return "Donor";
      case "bloodbank": return "Blood Bank Staff";
      case "admin": return "Administrator";
      case "user":
      default: return "Patient / User";
    }
  };

  return (
    <nav style={{
      backgroundColor: "#ffffff",
      borderBottom: "1px solid var(--border-color)",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
    }}>
      <div className="container" style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "72px"
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
          <div style={{
            background: "var(--primary)",
            width: "42px",
            height: "42px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff"
          }}>
            <Droplet size={26} fill="#ffffff" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.2rem", color: "var(--secondary)", letterSpacing: "-0.5px" }}>
              Blood<span style={{ color: "var(--primary)" }}>Care</span>
            </div>
            <div className="nav-tagline" style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600, letterSpacing: "0.5px" }}>
              DONATION NETWORK
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div style={{ display: "none", alignItems: "center", gap: "22px" }} className="desktop-links">
          <Link to="/" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Home</Link>
          <Link to="/find-blood" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Find Blood</Link>
          <Link to="/find-donors" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Find Donors</Link>
          <Link to="/blood-banks" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Blood Banks</Link>
          <Link to="/eligibility-checker" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Eligibility</Link>
          <Link to="/blood-groups" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Blood Groups</Link>
          <Link to="/process" style={{ color: "var(--text-main)", fontWeight: 600, fontSize: "0.92rem" }}>Process</Link>
        </div>

        {/* Action CTAs */}
        <div className="nav-actions" style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {/* Emergency Request Button */}
          <Link to="/emergency-request" className="btn btn-emergency btn-sm" style={{ display: "inline-flex" }}>
            <AlertOctagon size={16} />
            <span className="sos-full">Emergency SOS</span>
            <span className="sos-short">SOS</span>
          </Link>

          {/* User Logged In / Out */}
          {isAuthenticated ? (
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "6px 12px",
                  cursor: "pointer",
                  fontFamily: "inherit"
                }}
              >
                <div style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  backgroundColor: "var(--primary)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.8rem",
                  fontWeight: 700
                }}>
                  {user?.name ? user.name[0].toUpperCase() : "U"}
                </div>
                <div style={{ textAlign: "left", display: "none" }} className="user-text">
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--secondary)", lineHeight: 1.1 }}>
                    {user?.name?.split(" ")[0]}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    {getRoleLabel()}
                  </div>
                </div>
                <ChevronDown size={14} color="var(--text-muted)" />
              </button>

              {userDropdownOpen && (
                <div
                  onClick={() => setUserDropdownOpen(false)}
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "115%",
                    width: "210px",
                    background: "#ffffff",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-color)",
                    boxShadow: "var(--shadow-lg)",
                    padding: "8px",
                    zIndex: 100
                  }}
                >
                  <Link
                    to={getDashboardPath()}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "8px 12px",
                      fontSize: "0.875rem",
                      color: "var(--text-main)",
                      fontWeight: 600,
                      borderRadius: "var(--radius-sm)",
                    }}
                    className="dropdown-item"
                  >
                    <Activity size={16} color="var(--primary)" />
                    <span>My Dashboard</span>
                  </Link>
                  <div style={{ height: "1px", background: "var(--border-color)", margin: "4px 0" }} />
                  <button
                    onClick={handleLogout}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      width: "100%",
                      padding: "8px 12px",
                      fontSize: "0.875rem",
                      color: "var(--danger)",
                      fontWeight: 600,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      borderRadius: "var(--radius-sm)"
                    }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Link to="/login" className="btn btn-outline btn-sm desktop-login" style={{ display: "none" }}>
                Sign In
              </Link>
              <Link to="/register-donor" className="btn btn-primary btn-sm nav-donor-cta">
                Become a Donor
              </Link>
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "none",
              border: "none",
              color: "var(--secondary)",
              cursor: "pointer",
              padding: "4px"
            }}
            className="mobile-toggle"
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: "#ffffff",
          borderTop: "1px solid var(--border-color)",
          padding: "1rem 1.25rem 1.5rem 1.25rem",
          display: "flex",
          flexDirection: "column",
          gap: "14px"
        }}>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Home</Link>
          <Link to="/find-blood" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Find Blood</Link>
          <Link to="/find-donors" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Find Donors</Link>
          <Link to="/blood-banks" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Blood Banks</Link>
          <Link to="/hospitals" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Nearby Hospitals</Link>
          <Link to="/request-blood" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Request Blood</Link>
          <Link to="/eligibility-checker" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Eligibility Checker</Link>
          <Link to="/blood-groups" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Blood Groups Matrix</Link>
          <Link to="/process" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Donation Process</Link>
          <Link to="/about" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>About Us</Link>
          <Link to="/faq" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>FAQ</Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, color: "var(--secondary)" }}>Contact & Helpline</Link>

          {!isAuthenticated && (
            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline" style={{ flex: 1 }}>Sign In</Link>
              <Link to="/register-donor" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary" style={{ flex: 1 }}>Register</Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (min-width: 900px) {
          .desktop-links { display: flex !important; }
          .desktop-login { display: inline-flex !important; }
          .user-text { display: block !important; }
          .mobile-toggle { display: none !important; }
        }
        .sos-short { display: none; }
        /* Keep the header within the screen on phones so the page never scrolls sideways */
        @media (max-width: 520px) {
          .nav-tagline { display: none; }
          .nav-donor-cta { display: none; } /* already in the mobile menu as Register */
          .sos-full { display: none; }
          .sos-short { display: inline; }
          .nav-actions { gap: 6px !important; }
          .nav-actions .btn { padding: 0.35rem 0.6rem; }
          .nav-actions > div > button { padding: 4px 6px !important; gap: 4px !important; }
        }
        .dropdown-item:hover {
          background-color: var(--bg-subtle);
          color: var(--primary);
        }
      `}</style>
    </nav>
  );
}
