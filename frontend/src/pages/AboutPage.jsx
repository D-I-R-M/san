import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShieldCheck, Award, Users, BookOpen, Target } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "900px" }}>
        <div className="section-header">
          <span className="section-subtitle">Our Purpose</span>
          <h1 className="section-title">About BloodCare Management System</h1>
          <p className="section-desc">
            A comprehensive Web Technology college project solving real-world blood supply deficits and streamlining emergency transfusion coordination.
          </p>
        </div>

        <div className="card" style={{ padding: "2.5rem", marginBottom: "2.5rem" }}>
          <h2 style={{ fontSize: "1.45rem", marginBottom: "1rem", color: "var(--secondary)" }}>
            Project Vision & Medical Objective
          </h2>
          <p style={{ lineHeight: "1.7", color: "var(--text-main)", marginBottom: "1.25rem" }}>
            The <strong>Blood Donation Management System</strong> was conceptualized and developed as an advanced, responsive full-stack platform to bridge the critical information gap between voluntary donors, patients facing emergency trauma or surgeries, certified regional blood banks, and healthcare administrators.
          </p>
          <p style={{ lineHeight: "1.7", color: "var(--text-main)" }}>
            Traditional blood requisition often suffers from fragmented telephone calls, non-transparent stock counts, and delayed donor responses. By integrating geospatial proximity queries with biological compatibility algorithms, our application matches compatible donors within minutes while strictly maintaining personal donor privacy.
          </p>
        </div>

        <div className="grid-3" style={{ marginBottom: "2.5rem" }}>
          <div className="card">
            <div style={{ background: "var(--primary-light)", color: "var(--primary)", width: "48px", height: "48px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
              <Target size={24} />
            </div>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "0.5rem" }}>Zero-Waste Stock</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              Real-time inventory monitoring across all 8 blood groups to eliminate expiry and shortages in public healthcare centers.
            </p>
          </div>

          <div className="card">
            <div style={{ background: "var(--info-bg)", color: "var(--info)", width: "48px", height: "48px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
              <ShieldCheck size={24} />
            </div>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "0.5rem" }}>Privacy Protected</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              Donors' exact residential coordinates and private phone numbers are kept safe and masked from open public exposure.
            </p>
          </div>

          <div className="card">
            <div style={{ background: "var(--success-bg)", color: "var(--success)", width: "48px", height: "48px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
              <Award size={24} />
            </div>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "0.5rem" }}>Academic Excellence</h3>
            <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              Architected to industry software standards: React.js, Express REST APIs, MongoDB Mongoose, and OpenStreetMap.
            </p>
          </div>
        </div>

        <div className="card" style={{ padding: "2.5rem", backgroundColor: "var(--bg-subtle)" }}>
          <h3 style={{ fontSize: "1.25rem", marginBottom: "1rem", color: "var(--secondary)" }}>
            College Viva & Project Credits
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", fontSize: "0.925rem" }}>
            <div>
              <strong>Course:</strong> Web Technology Laboratory<br/>
              <strong>Branch:</strong> Computer Science and Engineering<br/>
              <strong>Architecture:</strong> Model-View-Controller (MVC) + React SPA<br/>
            </div>
            <div>
              <strong>Frontend:</strong> React 18, React Router v6, Leaflet Maps<br/>
              <strong>Backend:</strong> Node.js, Express.js RESTful APIs<br/>
              <strong>Database:</strong> MongoDB &amp; Mongoose Schemas<br/>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
