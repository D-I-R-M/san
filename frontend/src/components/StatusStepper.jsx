import React from "react";
import { Check, Clock, AlertCircle } from "lucide-react";

export const STAGES = [
  { id: "requested", label: "Requested", desc: "Request submitted to system" },
  { id: "matching", label: "Matching", desc: "Searching compatible donors & banks" },
  { id: "found", label: "Donor/Bank Found", desc: "Available unit / donor identified" },
  { id: "confirmed", label: "Confirmed", desc: "Appointment & units verified" },
  { id: "collected", label: "Blood Collected", desc: "Units picked up or transfused" },
  { id: "completed", label: "Completed", desc: "Transfusion life saved" },
];

export default function StatusStepper({ currentStatus = "requested" }) {
  const currentIndex = STAGES.findIndex(
    (s) => s.id.toLowerCase() === (currentStatus || "").toLowerCase()
  );

  const activeIdx = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div style={{ padding: "1.5rem 0" }}>
      <div style={{
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        position: "relative"
      }}>
        {/* Continuous Connecting Line behind steps */}
        <div style={{
          position: "absolute",
          top: "20px",
          left: "5%",
          right: "5%",
          height: "3px",
          backgroundColor: "#E2E8F0",
          zIndex: 0
        }} />
        <div style={{
          position: "absolute",
          top: "20px",
          left: "5%",
          width: `${(activeIdx / (STAGES.length - 1)) * 90}%`,
          height: "3px",
          backgroundColor: "#C9182B",
          zIndex: 0,
          transition: "width 0.4s ease"
        }} />

        {STAGES.map((stage, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;

          let circleBg = "#ffffff";
          let circleBorder = "#CBD5E1";
          let circleColor = "#64748B";

          if (isDone) {
            circleBg = "#C9182B";
            circleBorder = "#C9182B";
            circleColor = "#ffffff";
          } else if (isCurrent) {
            circleBg = "#ffffff";
            circleBorder = "#C9182B";
            circleColor = "#C9182B";
          }

          return (
            <div
              key={stage.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                zIndex: 1,
                width: `${100 / STAGES.length}%`,
                textAlign: "center"
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: circleBg,
                  border: `3px solid ${circleBorder}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: circleColor,
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  boxShadow: isCurrent ? "0 0 0 4px #FFE4E8" : "none",
                  transition: "all 0.3s ease"
                }}
              >
                {isDone ? <Check size={18} strokeWidth={3} /> : idx + 1}
              </div>
              <div style={{ marginTop: "10px", padding: "0 4px" }}>
                <div style={{
                  fontSize: "0.85rem",
                  fontWeight: isCurrent ? 800 : 600,
                  color: isCurrent ? "#C9182B" : isDone ? "#0F172A" : "#94A3B8"
                }}>
                  {stage.label}
                </div>
                <div style={{
                  fontSize: "0.72rem",
                  color: "#94A3B8",
                  marginTop: "2px",
                  display: "none"
                }} className="stepper-desc">
                  {stage.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @media (min-width: 768px) {
          .stepper-desc { display: block !important; }
        }
      `}</style>
    </div>
  );
}
