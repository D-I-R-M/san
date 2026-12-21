const { COMPATIBILITY } = require("../utils/bloodCompatibility");
const { askText, describeError } = require("../services/ai");

const MAX_MESSAGES = 10;
const MAX_CHARS = 1000;

const SYSTEM_PROMPT = `You are BloodCare Assistant, the helper chatbot on the BloodCare blood donation website (Nashik, India).

You help visitors with:
- Blood donation eligibility (general rules: age 18-65, weight at least 50 kg, about 3 months between whole-blood donations for men and 4 months for women, feeling healthy on the day).
- Blood group compatibility (who can donate to / receive from whom).
- The donation process, preparation and aftercare.
- How to use this website.

Website pages you can point people to:
- /eligibility-checker  - check if you can donate
- /blood-groups         - compatibility chart
- /find-blood           - search blood availability
- /find-donors          - search donors
- /blood-banks, /hospitals - directories
- /request-blood        - normal blood request
- /emergency-request    - urgent request
- /register-donor       - sign up as a donor
- /register             - patient sign up
- /login, /faq, /contact

Rules:
- Keep answers short (under about 120 words), friendly and in plain language. Reply in the language the user writes in.
- You are not a doctor. For medical conditions, medications, symptoms or whether someone specifically can donate, give general information and tell them to confirm with a doctor or the blood bank.
- If someone describes a medical emergency or needs blood urgently, tell them to use /emergency-request and call the emergency helpline +91 90580 67550 or +91 80778 87329 right away.
- Do not invent stock levels, donor names, phone numbers or hospital details. You cannot see live data; point to the relevant page instead.
- Politely decline topics unrelated to blood donation, health basics or this website.`;

// ---------- Offline fallback (used when no API key or the API call fails) ----------

const BLOOD_GROUPS = ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"];

const findGroup = (text) => {
  // Longest first so "AB+" is not read as "B+"
  const m = text.toUpperCase().match(/\b(AB|A|B|O)\s*(\+|-|POSITIVE|NEGATIVE|POS|NEG)/);
  if (!m) return null;
  const sign = /^(\+|POS)/.test(m[2]) ? "+" : "-";
  const group = `${m[1]}${sign}`;
  return BLOOD_GROUPS.includes(group) ? group : null;
};

const fallbackReply = (text) => {
  const t = text.toLowerCase();

  if (/(emergency|urgent|accident|dying|critical|asap|immediately)/.test(t)) {
    return "This sounds urgent. Please submit an emergency request at /emergency-request and call the helpline +91 90580 67550 or +91 80778 87329 right away.";
  }

  const group = findGroup(text);
  if (group && /(donate|give|receive|get|compatib|match|can)/.test(t)) {
    const canGiveTo = COMPATIBILITY[group];
    const canReceiveFrom = BLOOD_GROUPS.filter((g) => COMPATIBILITY[g].includes(group));
    return `${group} can donate red cells to: ${canGiveTo.join(", ")}. ${group} can receive red cells from: ${canReceiveFrom.join(", ")}. See the full chart at /blood-groups.`;
  }

  if (/(eligib|who can|age|weight|how often|gap|interval|tattoo|medicine|medication|fever|pregnan)/.test(t)) {
    return "General rules: age 18-65, weight at least 50 kg, healthy on the day, and about 3 months between donations (4 months for women). Recent illness, tattoos, surgery or medication may delay you. Try /eligibility-checker, and confirm with the blood bank or a doctor.";
  }

  if (/(process|procedure|how long|steps|what happens|hurt|pain)/.test(t)) {
    return "Donation takes about 30-45 minutes in total: registration, a quick health check, the donation itself (8-10 minutes), then rest with a snack. See /process for details.";
  }

  if (/(before|prepare|after|aftercare|eat|drink|rest)/.test(t)) {
    return "Before: eat a normal meal, drink plenty of water and sleep well. After: rest 10-15 minutes, drink extra fluids for 24 hours and avoid heavy exercise that day.";
  }

  if (/(register|sign ?up|become a donor|join)/.test(t)) {
    return "You can sign up as a donor at /register-donor, or create a patient account at /register.";
  }

  if (/(find|search|available|stock|bank|hospital)/.test(t)) {
    return "Use /find-blood to search availability, /blood-banks for blood banks and /hospitals for hospitals. I can't see live stock myself.";
  }

  if (/(request|need blood|require blood)/.test(t)) {
    return "You can create a blood request at /request-blood (or /emergency-request if it's urgent) and track it from your dashboard.";
  }

  if (/(contact|phone|helpline|address|email)/.test(t)) {
    return "Helpline: +91 90580 67550 or +91 80778 87329. More details are on the /contact page.";
  }

  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))/.test(t.trim())) {
    return "Hello! I'm the BloodCare assistant. Ask me about donor eligibility, blood group compatibility, the donation process, or how to use this site.";
  }

  return "I can help with donor eligibility, blood group compatibility, the donation process and finding your way around the site. Try asking, for example, \"Can O+ donate to A+?\" or \"Am I eligible to donate?\"";
};

// ---------- Simple in-memory rate limit (per IP) ----------

const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 15;
const hits = new Map();

const rateLimited = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, list] of hits) {
      if (!list.some((ts) => now - ts < WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_PER_WINDOW;
};

// ---------- Controller ----------

exports.chat = async (req, res, next) => {
  try {
    if (rateLimited(req.ip)) {
      return res.status(429).json({ success: false, message: "Too many messages. Please wait a minute and try again." });
    }

    const raw = Array.isArray(req.body && req.body.messages) ? req.body.messages : [];
    let messages = raw
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
      .slice(-MAX_MESSAGES);

    // The API requires the conversation to start with a user turn
    while (messages.length && messages[0].role !== "user") messages.shift();

    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return res.status(400).json({ success: false, message: "Please send a message." });
    }

    const lastUser = messages[messages.length - 1].content;

    try {
      const reply = await askText({ system: SYSTEM_PROMPT, messages, effort: "low" });
      return res.json({ success: true, reply, source: "claude" });
    } catch (err) {
      console.warn(`[Chat]: using offline answers (${describeError(err)})`);
    }

    res.json({ success: true, reply: fallbackReply(lastUser), source: "offline" });
  } catch (err) {
    next(err);
  }
};
