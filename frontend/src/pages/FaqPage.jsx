import React, { useState } from "react";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "How frequently can an individual donate blood?",
      a: "Healthy male donors can donate whole blood every 3 months (90 days), while healthy female donors can donate every 4 months (120 days). Platelet apheresis donors can donate more frequently, up to every 2 weeks.",
    },
    {
      q: "Does donating blood cost any money or hurt?",
      a: "No! Voluntary donation is 100% free and noble. You will feel only a momentary pinch when the sterile needle is inserted. Refreshments and certificates of appreciation are provided immediately after.",
    },
    {
      q: "How does the smart donor matching algorithm work?",
      a: "When a patient or hospital submits a blood request, our matching engine checks biological ABO/Rh compatibility, current donor availability status, last donation date, and uses the Haversine distance formula to rank the nearest suitable donors within the chosen radius.",
    },
    {
      q: "Is my personal phone number and exact address exposed publicly?",
      a: "Never. We follow medical data privacy standards. Registered donors' full phone numbers and residential addresses are masked. Only authorized transfusion coordinators or hospital attender alerts connect you during an active request.",
    },
    {
      q: "How long can donated blood be preserved in a blood bank?",
      a: "Whole blood and Packed Red Blood Cells (PRBC) can be stored for up to 35 to 42 days at 2°C to 6°C with CPD/CPDA preservatives. Platelets are kept for up to 5 days at room temperature with continuous agitation, and Fresh Frozen Plasma (FFP) can be frozen for up to 1 year.",
    },
    {
      q: "What should I do in an extreme life-threatening transfusion emergency?",
      a: "Use our dedicated 'Emergency SOS' request button or call the 24/7 National Emergency Blood Helpline at +91 90580 67550 or +91 80778 87329. Emergency requests are visually highlighted in blood bank portals and trigger high-priority alerts to on-call donors.",
    },
  ];

  return (
    <div className="section-padding">
      <div className="container" style={{ maxWidth: "820px" }}>
        <div className="section-header">
          <span className="section-subtitle">Common Questions</span>
          <h1 className="section-title">Frequently Asked Questions</h1>
          <p className="section-desc">
            Everything you need to know about donating blood, requesting units, eligibility guidelines, and clinical safety.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="card"
                style={{
                  padding: "1.25rem 1.5rem",
                  cursor: "pointer",
                  borderColor: isOpen ? "var(--primary)" : "var(--border-color)",
                  transition: "var(--transition)"
                }}
                onClick={() => setOpenIndex(isOpen ? -1 : i)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
                  <h3 style={{ fontSize: "1.05rem", color: "var(--secondary)", fontWeight: 700 }}>
                    {faq.q}
                  </h3>
                  <div style={{ color: isOpen ? "var(--primary)" : "var(--text-muted)", flexShrink: 0 }}>
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {isOpen && (
                  <p style={{ marginTop: "0.85rem", color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: 1.6, borderTop: "1px solid var(--border-color)", paddingTop: "0.85rem" }}>
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
