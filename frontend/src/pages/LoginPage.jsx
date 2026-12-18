import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { LogIn, Droplet, Shield, Lock, Mail, User } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      showToast(`Welcome back, ${res.user.name}!`, "success");
      // Redirect based on role or original destination
      if (from) {
        navigate(from, { replace: true });
      } else {
        switch (res.user.role) {
          case "donor":
            navigate("/donor/dashboard");
            break;
          case "bloodbank":
            navigate("/bloodbank/dashboard");
            break;
          case "admin":
            navigate("/admin/dashboard");
            break;
          case "user":
          default:
            navigate("/user/dashboard");
            break;
        }
      }
    } else {
      showToast(res.message || "Invalid credentials. Try using one of the Demo Accounts below.", "error");
    }
  };

  // Quick Demo Account Clicker for College Viva Demonstration
  const handleQuickLogin = (demoEmail) => {
    setEmail(demoEmail);
    setPassword("password123");
  };

  return (
    <div className="section-padding" style={{ minHeight: "80vh", display: "flex", alignItems: "center" }}>
      <div className="container" style={{ maxWidth: "480px", width: "100%" }}>
        <div className="card" style={{ padding: "2.5rem", boxShadow: "var(--shadow-lg)" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div style={{
              background: "var(--primary)",
              color: "#ffffff",
              width: "50px",
              height: "50px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1rem auto"
            }}>
              <Droplet size={28} fill="#ffffff" />
            </div>
            <h1 style={{ fontSize: "1.6rem", color: "var(--secondary)", marginBottom: "0.25rem" }}>
              Sign In to BloodCare
            </h1>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Access your personalized donor, patient, or healthcare portal
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div style={{ position: "relative" }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. yourname@email.com"
                  required
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Password *</label>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="form-control"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: "100%", padding: "0.8rem", fontSize: "1rem", marginTop: "0.5rem" }}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          {/* College Viva One-Click Demo Credentials */}
          <div style={{
            marginTop: "2rem",
            padding: "1rem",
            backgroundColor: "var(--bg-subtle)",
            borderRadius: "var(--radius-md)",
            border: "1px dashed var(--border-color)"
          }}>
            <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--secondary)", textTransform: "uppercase", marginBottom: "8px", textAlign: "center" }}>
              Quick Viva Demo Logins (Password: password123)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
              <button
                type="button"
                onClick={() => handleQuickLogin("admin@bloodcare.org")}
                className="btn btn-outline btn-sm"
                style={{ fontSize: "0.75rem" }}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("bank@bloodcare.org")}
                className="btn btn-outline btn-sm"
                style={{ fontSize: "0.75rem" }}
              >
                Blood Bank Staff
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("donor@bloodcare.org")}
                className="btn btn-outline btn-sm"
                style={{ fontSize: "0.75rem" }}
              >
                Donor (Rahul)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin("user@bloodcare.org")}
                className="btn btn-outline btn-sm"
                style={{ fontSize: "0.75rem" }}
              >
                Patient / User
              </button>
            </div>
          </div>

          <div style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
            Don't have an account yet?{" "}
            <Link to="/register-donor" style={{ fontWeight: 700, color: "var(--primary)" }}>
              Register as Donor
            </Link>{" "}
            or{" "}
            <Link to="/register" style={{ fontWeight: 700, color: "var(--secondary)" }}>
              Patient Signup
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
