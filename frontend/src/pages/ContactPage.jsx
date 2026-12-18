import React, { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle } from "lucide-react";
import { useToast } from "../context/ToastContext";

export default function ContactPage() {
  const { showToast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    showToast("Thank you! Your message has been sent to our blood center support team.", "success");
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "960px" }}>
        <div className="section-header">
          <span className="section-subtitle">Get in Touch</span>
          <h1 className="section-title">Contact &amp; Emergency Support</h1>
          <p className="section-desc">
            Have questions about donor eligibility, bulk hospital supplies, or system feedback? We are here 24/7.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem" }} className="contact-grid">
          {/* Direct Support Info */}
          <div>
            <div className="card" style={{ padding: "2rem", marginBottom: "1.5rem", borderLeft: "4px solid var(--primary)" }}>
              <h3 style={{ fontSize: "1.2rem", marginBottom: "1rem", color: "var(--secondary)" }}>
                24/7 Emergency Helpline
              </h3>
              <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                For immediate life-threatening emergency blood requisitions, call our dispatch center:
              </p>
              <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--primary)" }}>
                1800-11-9999
              </div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--secondary)", marginTop: "4px" }}>
                +91 98230 12345
              </div>
            </div>

            <div className="card" style={{ padding: "1.75rem" }}>
              <h4 style={{ fontSize: "1.05rem", marginBottom: "1.25rem", color: "var(--secondary)" }}>
                Headquarters &amp; Coordination Cell
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", fontSize: "0.9rem" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                  <MapPin size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span>Central Blood Transfusion Council Complex, Trimbak Road, Nashik - 422002</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Mail size={18} color="var(--primary)" />
                  <span>coordination@bloodcare.org</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Clock size={18} color="var(--primary)" />
                  <span>Control Room: Open 24 Hours / 365 Days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="card" style={{ padding: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", marginBottom: "1.25rem", color: "var(--secondary)" }}>
              Send an Inquiry
            </h3>

            {submitted ? (
              <div style={{ textAlign: "center", padding: "2rem 0" }}>
                <CheckCircle size={48} color="var(--success)" style={{ margin: "0 auto 1rem auto" }} />
                <h4 style={{ marginBottom: "0.5rem" }}>Message Received!</h4>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                  Our transfusion coordinator will contact you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Your Name *</label>
                  <input type="text" required className="form-control" placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input type="email" required className="form-control" placeholder="you@email.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input type="text" className="form-control" placeholder="Donation inquiry / Blood drive organizing" />
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea required className="form-control" rows={4} placeholder="Type your message here..." />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                  <Send size={16} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
