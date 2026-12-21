import React from "react";
import { Sparkles } from "lucide-react";

// Small label telling the user whether Claude answered or the built-in offline rules did
export default function AiSourceNote({ source, aiText = "Answered by AI (Claude). Always confirm with a doctor or blood bank." }) {
  const ai = source === "claude";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.75rem" }}>
      <Sparkles size={13} color={ai ? "var(--primary)" : "var(--text-light)"} />
      {ai ? aiText : "Quick answer from built-in rules (AI is not available right now)."}
    </div>
  );
}
