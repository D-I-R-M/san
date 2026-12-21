import React, { useState } from "react";
import { Sparkles, CheckCircle2, AlertTriangle, XCircle, Stethoscope } from "lucide-react";
import AiSourceNote from "./AiSourceNote";

const VERDICTS = {
  likely_eligible: { label: "Likely eligible", color: "var(--success)", bg: "var(--success-bg)", Icon: CheckCircle2 },
  temporarily_deferred: { label: "Wait before donating", color: "var(--warning)", bg: "var(--warning-bg)", Icon: AlertTriangle },
  check_with_doctor: { label: "Check with a doctor", color: "var(--info)", bg: "var(--info-bg)", Icon: Stethoscope },
  not_eligible: { label: "Probably not eligible", color: "var(--danger)", bg: "var(--danger-bg)", Icon: XCircle },
};

// Free-text health check: the donor describes their situation in their own words
export default function AiEligibilityCard() {
  const [form, setForm] = useState({ age: "", weight: "", gender: "male", lastDonationMonths: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState(null);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setAnswer(null);
    try {
      const res = await fetch("/api/ai/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          lastDonationMonths: form.lastDonationMonths === "" ? null : form.lastDonationMonths,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || "Could not check right now.");
      setAnswer(data);
    } catch (err) {
      setError(err.message || "Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const v = answer && (VERDICTS[answer.result.verdict] || VERDICTS.check_with_doctor);

  return (
    <div className="card" style={{ padding: "2rem", marginTop: "2rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "0.5rem" }}>
        <Sparkles size={22} color="var(--primary)" />
        <h2 style={{ fontSize: "1.3rem", color: "var(--secondary)" }}>Ask AI about your health</h2>
      </div>
      <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1.25rem" }}>
        Not sure if a medicine, illness, tattoo or recent trip affects you? Describe it in your own words.
      </p>

      <form onSubmit={onSubmit}>
        <div className="grid-4" style={{ gap: "1rem" }}>
          <div className="form-group">
            <label className="form-label">Age</label>
            <input type="number" name="age" value={form.age} onChange={onChange} min="1" max="120" className="form-control" placeholder="e.g. 24" />
          </div>
          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <input type="number" name="weight" value={form.weight} onChange={onChange} min="1" max="300" className="form-control" placeholder="e.g. 62" />
          </div>
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select name="gender" value={form.gender} onChange={onChange} className="form-select">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Last donated</label>
            <select name="lastDonationMonths" value={form.lastDonationMonths} onChange={onChange} className="form-select">
              <option value="">Never / not sure</option>
              <option value="1">Under 2 months ago</option>
              <option value="3">About 3 months ago</option>
              <option value="5">4 to 6 months ago</option>
              <option value="12">Over 6 months ago</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Your health, in your own words</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={onChange}
            rows={4}
            maxLength={1500}
            className="form-control"
            placeholder="e.g. I got a tattoo 3 months ago and I take medicine for blood pressure."
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Sparkles size={16} /> {loading ? "Checking…" : "Check with AI"}
        </button>
      </form>

      {error && (
        <div className="alert alert-danger" style={{ marginTop: "1rem" }}>
          {error}
        </div>
      )}

      {answer && v && (
        <div style={{ marginTop: "1.5rem", padding: "1.25rem", borderRadius: "var(--radius-md)", background: v.bg, border: `1px solid ${v.color}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: v.color, fontWeight: 800, fontSize: "1.1rem" }}>
            <v.Icon size={22} /> {v.label}
          </div>
          <p style={{ margin: "0.5rem 0", color: "var(--text-main)" }}>{answer.result.summary}</p>
          {answer.result.wait_period && (
            <p style={{ margin: "0.25rem 0", fontWeight: 600, color: "var(--secondary)" }}>Wait: {answer.result.wait_period}</p>
          )}
          {answer.result.reasons.length > 0 && (
            <ul style={{ margin: "0.5rem 0 0 1.1rem", fontSize: "0.9rem", color: "var(--text-main)" }}>
              {answer.result.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
          {answer.result.next_steps.length > 0 && (
            <>
              <div style={{ fontWeight: 700, fontSize: "0.85rem", marginTop: "0.75rem", color: "var(--secondary)" }}>Next steps</div>
              <ul style={{ margin: "0.25rem 0 0 1.1rem", fontSize: "0.9rem", color: "var(--text-main)" }}>
                {answer.result.next_steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </>
          )}
          <AiSourceNote source={answer.source} />
        </div>
      )}
    </div>
  );
}
