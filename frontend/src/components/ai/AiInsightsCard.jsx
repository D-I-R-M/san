import React, { useState } from "react";
import { Sparkles, AlertOctagon, AlertTriangle, Info, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AiSourceNote from "./AiSourceNote";

const SEVERITY = {
  critical: { color: "var(--danger)", bg: "var(--danger-bg)", Icon: AlertOctagon },
  warning: { color: "var(--warning)", bg: "var(--warning-bg)", Icon: AlertTriangle },
  info: { color: "var(--info)", bg: "var(--info-bg)", Icon: Info },
};

// Admin-only briefing generated from live stock and open requests
export default function AiInsightsCard() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/insights", { headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || "Could not generate insights.");
      setData(json);
    } catch (err) {
      setError(err.message || "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: "1.75rem", marginBottom: "2.5rem", borderTop: "4px solid var(--primary)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Sparkles size={22} color="var(--primary)" />
          <div>
            <h2 style={{ fontSize: "1.25rem", color: "var(--secondary)" }}>AI Stock Insights</h2>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Reads live stock and open requests, then flags what needs attention</div>
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn btn-primary btn-sm">
          {data ? <RefreshCw size={14} /> : <Sparkles size={14} />} {loading ? "Analysing…" : data ? "Refresh" : "Generate insights"}
        </button>
      </div>

      {error && <div className="alert alert-danger" style={{ marginTop: "1rem" }}>{error}</div>}

      {data && (
        <div style={{ marginTop: "1.25rem" }}>
          {/* The numbers the briefing was based on */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(92px, 1fr))", gap: "6px", marginBottom: "1rem" }}>
            {data.snapshot.map((g) => (
              <div key={g.bloodGroup} style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-sm)", padding: "6px 8px", fontSize: "0.78rem", background: g.availableUnits <= 5 ? "var(--danger-bg)" : g.availableUnits <= 10 ? "var(--warning-bg)" : "var(--bg-subtle)" }}>
                <div style={{ fontWeight: 800, color: "var(--primary)" }}>{g.bloodGroup}</div>
                <div style={{ color: "var(--text-main)" }}>{g.availableUnits} units</div>
                <div style={{ color: "var(--text-muted)" }}>{g.openRequests} request{g.openRequests === 1 ? "" : "s"}</div>
              </div>
            ))}
          </div>

          <p style={{ fontWeight: 700, color: "var(--secondary)", marginBottom: "0.75rem" }}>{data.result.headline}</p>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "1rem" }}>
            {data.result.alerts.map((a, i) => {
              const s = SEVERITY[a.severity] || SEVERITY.info;
              return (
                <div key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start", padding: "8px 12px", borderRadius: "var(--radius-sm)", background: s.bg, color: s.color, fontSize: "0.9rem", fontWeight: 600 }}>
                  <s.Icon size={16} style={{ flexShrink: 0, marginTop: "3px" }} />
                  <span>{a.message}</span>
                </div>
              );
            })}
          </div>

          {data.result.recommendations.length > 0 && (
            <>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--secondary)" }}>Recommended actions</div>
              <ol style={{ margin: "0.35rem 0 0 1.2rem", fontSize: "0.9rem", color: "var(--text-main)" }}>
                {data.result.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ol>
            </>
          )}

          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.75rem" }}>
            Generated {new Date(data.generatedAt).toLocaleString()}
          </div>
          <AiSourceNote source={data.source} aiText="Written by AI (Claude) from the live numbers above. Double-check before acting." />
        </div>
      )}
    </div>
  );
}
