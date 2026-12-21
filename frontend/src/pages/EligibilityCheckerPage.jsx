import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, XCircle, Info, ArrowRight, RotateCcw, ShieldAlert } from "lucide-react";
import AiEligibilityCard from "../components/ai/AiEligibilityCard";

export default function EligibilityCheckerPage() {
  const [formData, setFormData] = useState({
    age: "",
    weight: "",
    gender: "male",
    lastDonationMonths: "6",
    hasRecentTattooOrSurgery: "no",
    hasChronicIllness: "no",
    isPregnantOrAntibiotics: "no",
    isFeelingHealthyToday: "yes",
  });

  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheck = (e) => {
    e.preventDefault();
    const age = parseInt(formData.age, 10);
    const weight = parseFloat(formData.weight);
    const months = parseInt(formData.lastDonationMonths, 10);

    const reasons = [];

    // Medical Rules Evaluation
    if (isNaN(age) || age < 18) {
      reasons.push("Donors must be at least 18 years old.");
    } else if (age > 65) {
      reasons.push("Donors over 65 require special clearance from a medical practitioner.");
    }

    if (isNaN(weight) || weight < 50) {
      reasons.push("Minimum body weight for safe donation is 50 kg (110 lbs).");
    }

    if (formData.gender === "male" && months < 3) {
      reasons.push("Male donors must observe at least a 3-month (90 days) rest period between donations.");
    } else if (formData.gender === "female" && months < 4) {
      reasons.push("Female donors must observe at least a 4-month (120 days) rest period between donations.");
    }

    if (formData.hasRecentTattooOrSurgery === "yes") {
      reasons.push("A mandatory 6-month deferral applies following tattoos, piercings, or major surgeries.");
    }

    if (formData.isPregnantOrAntibiotics === "yes") {
      reasons.push("Currently pregnant, breastfeeding, or taking active antibiotic medication.");
    }

    if (formData.isFeelingHealthyToday === "no") {
      reasons.push("You must be feeling completely well and symptom-free on the day of donation.");
    }

    if (formData.hasChronicIllness === "yes") {
      setResult({
        status: "consult",
        title: "Medical Consultation Required",
        message: "Due to your medical history, please consult the blood bank physician during screening.",
        reasons,
      });
      return;
    }

    if (reasons.length === 0) {
      setResult({
        status: "eligible",
        title: "You Are Likely Eligible to Donate Blood!",
        message: "Great news! Based on standard criteria, you meet the health guidelines to donate blood and save lives.",
        reasons: [],
      });
    } else {
      setResult({
        status: "ineligible",
        title: "Temporarily Ineligible for Blood Donation",
        message: "Based on the information provided, you should wait or review the following criteria before donating:",
        reasons,
      });
    }
  };

  const handleReset = () => {
    setResult(null);
    setFormData({
      age: "",
      weight: "",
      gender: "male",
      lastDonationMonths: "6",
      hasRecentTattooOrSurgery: "no",
      hasChronicIllness: "no",
      isPregnantOrAntibiotics: "no",
      isFeelingHealthyToday: "yes",
    });
  };

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "800px" }}>
        <div className="section-header">
          <span className="section-subtitle">Self-Screening Tool</span>
          <h1 className="section-title">Donor Eligibility Checker</h1>
          <p className="section-desc">
            Take this quick 1-minute medical self-assessment to check if you are eligible to donate whole blood today.
          </p>
        </div>

        {/* Medical Disclaimer Banner */}
        <div className="alert alert-info" style={{ marginBottom: "2rem" }}>
          <ShieldAlert size={22} style={{ flexShrink: 0 }} />
          <div>
            <strong>Medical Disclaimer:</strong> This automated tool provides preliminary guidance based on National Blood Transfusion Council guidelines. Final donation clearance is always conducted on-site by a licensed medical officer (hemoglobin test, blood pressure, and mini-physical).
          </div>
        </div>

        {!result ? (
          <form onSubmit={handleCheck} className="card" style={{ padding: "2.5rem" }}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Your Age (Years) *</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g. 21"
                  required
                  min="1"
                  max="120"
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Body Weight (kg) *</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  placeholder="e.g. 65"
                  required
                  min="1"
                  max="250"
                  className="form-control"
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Biological Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} className="form-select">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Time Since Last Blood Donation *</label>
                <select name="lastDonationMonths" value={formData.lastDonationMonths} onChange={handleChange} className="form-select">
                  <option value="12">Never donated before / Over 1 year ago</option>
                  <option value="6">6 to 12 months ago</option>
                  <option value="4">4 to 5 months ago</option>
                  <option value="2">Less than 3 months ago</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Have you gotten a tattoo, body piercing, or acupuncture in the past 6 months? *</label>
              <select name="hasRecentTattooOrSurgery" value={formData.hasRecentTattooOrSurgery} onChange={handleChange} className="form-select">
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Are you currently pregnant, breastfeeding, or taking prescription antibiotics? *</label>
              <select name="isPregnantOrAntibiotics" value={formData.isPregnantOrAntibiotics} onChange={handleChange} className="form-select">
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Do you feel active, well, and symptom-free today? *</label>
              <select name="isFeelingHealthyToday" value={formData.isFeelingHealthyToday} onChange={handleChange} className="form-select">
                <option value="yes">Yes, feeling healthy</option>
                <option value="no">No, feeling unwell / cold / fever</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Any history of chronic cardiac, liver, hepatitis B/C, or HIV conditions? *</label>
              <select name="hasChronicIllness" value={formData.hasChronicIllness} onChange={handleChange} className="form-select">
                <option value="no">No chronic conditions</option>
                <option value="yes">Yes, have diagnosed condition</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "1rem" }}>
              Evaluate My Eligibility
            </button>
          </form>
        ) : (
          <div className="card" style={{ padding: "2.5rem", textAlign: "center" }}>
            <div style={{
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              backgroundColor:
                result.status === "eligible"
                  ? "var(--success-bg)"
                  : result.status === "consult"
                  ? "var(--warning-bg)"
                  : "var(--danger-bg)",
              color:
                result.status === "eligible"
                  ? "var(--success)"
                  : result.status === "consult"
                  ? "var(--warning)"
                  : "var(--danger)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.5rem auto"
            }}>
              {result.status === "eligible" && <CheckCircle2 size={42} />}
              {result.status === "consult" && <AlertTriangle size={42} />}
              {result.status === "ineligible" && <XCircle size={42} />}
            </div>

            <h2 style={{ marginBottom: "0.75rem", color: "var(--secondary)" }}>{result.title}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "1.05rem", marginBottom: "1.75rem", maxWidth: "600px", margin: "0 auto 1.75rem auto" }}>
              {result.message}
            </p>

            {result.reasons.length > 0 && (
              <div style={{
                backgroundColor: "var(--bg-subtle)",
                borderRadius: "var(--radius-md)",
                padding: "1.25rem",
                textAlign: "left",
                marginBottom: "2rem",
                border: "1px solid var(--border-color)"
              }}>
                <strong style={{ display: "block", marginBottom: "0.5rem", color: "var(--secondary)" }}>
                  Medical criteria notes:
                </strong>
                <ul style={{ paddingLeft: "1.25rem", color: "var(--text-main)", fontSize: "0.92rem", display: "flex", flexDirection: "column", gap: "6px" }}>
                  {result.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
              {result.status === "eligible" ? (
                <>
                  <Link to="/register-donor" className="btn btn-primary btn-lg">
                    Register as Donor <ArrowRight size={18} />
                  </Link>
                  <Link to="/find-blood" className="btn btn-outline btn-lg">
                    View Blood Requests
                  </Link>
                </>
              ) : (
                <button onClick={handleReset} className="btn btn-secondary btn-lg">
                  <RotateCcw size={18} /> Retake Assessment
                </button>
              )}
            </div>
          </div>
        )}

        <AiEligibilityCard />
      </div>
    </div>
  );
}
