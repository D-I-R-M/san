// Offline (no-AI) reader for emergency blood request messages, e.g. WhatsApp forwards like
//   "Need O-ve blood. Patient: Ramesh Kumar | Hospital: Wockhardt, Nashik | Units: 2 | Contact: +91 98765 43210"
// It only fills what it can find with confidence: leaving a field empty is better than a wrong value.

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const PRIORITIES = {
  immediate: "Immediate (< 1 Hour)",
  urgent: "Urgent (< 3 Hours)",
  today: "Today (< 6 Hours)",
};

const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, single: 1, couple: 2 };

const CITIES = [
  "Navi Mumbai", "New Delhi", "Nashik", "Pune", "Mumbai", "Thane", "Nagpur", "Aurangabad", "Chhatrapati Sambhajinagar",
  "Kolhapur", "Solapur", "Satara", "Sangli", "Jalgaon", "Ahmednagar", "Dhule", "Malegaon", "Nanded", "Latur", "Amravati",
  "Akola", "Ratnagiri", "Delhi", "Bengaluru", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Surat",
  "Vadodara", "Rajkot", "Jaipur", "Lucknow", "Kanpur", "Indore", "Bhopal", "Patna", "Chandigarh", "Kochi", "Goa",
  "Noida", "Gurgaon", "Gurugram", "Ghaziabad", "Faridabad", "Visakhapatnam", "Coimbatore", "Mysuru", "Mysore",
];

const HOSPITAL_WORDS = ["Nursing Home", "Medical College", "Medical Centre", "Medical Center", "Blood Bank", "Blood Centre", "Hospitals", "Hospital", "Clinic", "Institute"];

// Words that end a name or hospital phrase when reading word by word
const STOP_WORDS = new Set(
  ("a an the at in on to for of from with and or is are was be by near admitted needs need needed require requires required " +
    "urgent urgently please pls help blood unit units bottle bottles pint pints bag bags age aged years yrs old call contact " +
    "mob mobile phone ph no number whatsapp patient name pt my our his her their father mother brother sister son daughter " +
    "wife husband uncle aunt friend grandfather grandmother relative today tomorrow tonight asap immediately group positive negative " +
    "hospital clinic ward icu bed case for").split(" ")
);

const CONDITIONS = [
  { re: /\b(accident|trauma|injur\w*|fracture)\b/i, label: "Accident / trauma" },
  { re: /\b(surgery|operation|bypass|transplant)\b/i, label: "Surgery" },
  { re: /\b(delivery|pregnan\w*|c-section|caesarean|cesarean|postpartum|childbirth)\b/i, label: "Delivery / pregnancy" },
  { re: /\b(dengue|platelets?)\b/i, label: "Dengue (platelets)" },
  { re: /\bthalass?a?emi\w*\b/i, label: "Thalassemia" },
  { re: /\b(cancer|chemo\w*|leuka?emia|tumou?r)\b/i, label: "Cancer treatment" },
  { re: /\b(dialysis|kidney)\b/i, label: "Kidney / dialysis" },
  { re: /\ban(a)?emi(a|c)\b/i, label: "Anaemia" },
  { re: /\bburns?\b/i, label: "Burns" },
  { re: /\b(bleeding|ha?emorrhage|blood loss)\b/i, label: "Heavy bleeding" },
];

const titleCase = (s) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(" ");

const isWord = (t) => /^[A-Za-z][A-Za-z.'&-]*$/.test(t);

// Text after a label such as "Patient name:" up to the next separator
const labelled = (text, labelRe) => {
  const m = text.match(new RegExp(`(?:^|[\\n|;,*]|\\s)(?:${labelRe})\\s*[:=\\-–]\\s*([^\\n|;*]+)`, "i"));
  return m ? m[1].trim() : "";
};

// Up to `max` name-like words from the start of a string, stopping at stop words or punctuation
const leadingWords = (s, max = 3, requireCapital = false) => {
  const out = [];
  for (const raw of s.split(/\s+/)) {
    const t = raw.replace(/[,.()!?:]+$/, "");
    if (!t || !isWord(t) || STOP_WORDS.has(t.toLowerCase())) break;
    if (requireCapital && !/^[A-Z]/.test(t)) break;
    out.push(t);
    if (out.length === max || /[,.()!?:]$/.test(raw)) break;
  }
  return out.join(" ");
};

const findBloodGroup = (text) => {
  const labelledGroup = labelled(text, "blood\\s*group|b\\.?\\s?g\\.?|group|bg");
  const sources = labelledGroup ? [labelledGroup, text] : [text];
  const re = /(?:^|[^A-Za-z])(AB|A|B|O)\s*(\+\s*ve\b|-\s*ve\b|\+|-|positive\b|negative\b|pos\b|neg\b|\(\s*positive\s*\)|\(\s*negative\s*\))/gi;
  for (const src of sources) {
    // Several group-like phrases ("A positive attitude ... needs B+"): prefer the one written with a
    // symbol, or the one next to words like blood/group/units; otherwise the first one.
    let best = null;
    for (const m of src.matchAll(re)) {
      const sign = /^(\+|pos|positive|\(\s*positive)/i.test(m[2].trim()) ? "+" : "-";
      const group = m[1].toUpperCase() + sign;
      if (!BLOOD_GROUPS.includes(group)) continue;
      const after = src.slice(m.index + m[0].length, m.index + m[0].length + 25);
      let score = /^[+-]/.test(m[2].trim()) ? 2 : 0; // "+", "-", "+ve", "-ve"
      if (/^\W*(blood|group|units?|bottles?|bags?|pints?|needed|required|\(|,|\.|$)/i.test(after)) score += 1;
      if (!best || score > best.score) best = { group, score };
    }
    if (best) return best.group;
  }
  return "UNKNOWN";
};

const findUnits = (text) => {
  const words = Object.keys(NUMBER_WORDS).join("|");
  const toNum = (v) => (/^\d+$/.test(v) ? parseInt(v, 10) : NUMBER_WORDS[v.toLowerCase()] || 0);
  const lab = labelled(text, "units?|qty|quantity|no\\.?\\s*of\\s*units|bottles?|bags?");
  if (lab) {
    const m = lab.match(new RegExp(`^(\\d+|${words})\\b`, "i"));
    if (m) return toNum(m[1]);
  }
  const m = text.match(new RegExp(`\\b(\\d{1,2}|${words})\\s*(?:units?|bottles?|bags?|pints?|packs?)\\b`, "i"));
  const n = m ? toNum(m[1]) : 0;
  return n > 0 && n <= 20 ? n : 0;
};

const findPhone = (text) => {
  const candidates = text.match(/\+?\d[\d\s().-]{7,}\d/g) || [];
  for (const c of candidates) {
    const digits = c.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 13) return (c.trim().startsWith("+") ? "+" : "") + digits;
  }
  return "";
};

const findCity = (text, hospitalPhrase) => {
  const lab = labelled(text, "city|location|place|address|venue");
  // "Location: Sahyadri Hospital, Pune" -> the part after the hospital
  const pools = [lab, hospitalPhrase, text].filter(Boolean);
  for (const pool of pools) {
    for (const city of CITIES) {
      if (new RegExp(`\\b${city.replace(" ", "\\s+")}\\b`, "i").test(pool)) return city === "Bangalore" ? "Bengaluru" : city;
    }
  }
  return "";
};

const findHospital = (text) => {
  // Labelled first ("Hospital: Wockhardt, Nashik"), then any "<name> Hospital/Clinic/..." phrase
  const lab = labelled(text, "hospital(?:\\s*name)?|admitted\\s*(?:at|in)|location|venue|place");
  const kw = HOSPITAL_WORDS.map((w) => w.replace(" ", "\\s+")).join("|");
  const sources = lab ? [lab, text] : [text];
  for (const src of sources) {
    const m = src.match(new RegExp(`\\b(${kw})\\b`, "i"));
    if (!m) {
      // Labelled value without a keyword, e.g. "Hospital: Wockhardt, Nashik"
      if (src === lab && !/location|venue|place/i.test(src)) {
        const name = leadingWords(lab.split(",")[0], 4);
        if (name) return { name: titleCase(name), phrase: lab };
      }
      continue;
    }
    const before = src.slice(0, m.index).trim().split(/\s+/);
    const words = [];
    for (let i = before.length - 1; i >= 0 && words.length < 4; i--) {
      const t = before[i].replace(/^[(]+/, "");
      if (/[,.;:|!)]$/.test(t) || !isWord(t) || STOP_WORDS.has(t.toLowerCase())) break;
      words.unshift(t);
    }
    if (!words.length) continue;
    const keyword = titleCase(m[1].replace(/\s+/g, " "));
    return { name: `${titleCase(words.join(" "))} ${keyword}`, phrase: src.slice(m.index) };
  }
  return { name: "", phrase: "" };
};

const findPatientName = (text) => {
  // 1. Labelled: "Patient name: X", "Pt name: X", "Name: X", "Patient: X"
  const lab = labelled(text, "patient(?:'s)?\\s*name|pt\\.?\\s*name|patient|name");
  if (lab) {
    const n = leadingWords(lab, 3);
    if (n) return titleCase(n);
  }
  // 2. "patient name ramesh patil" (no colon)
  let m = text.match(/\b(?:patient(?:'s)?\s+name|pt\.?\s+name|name)\s+(?:is\s+)?([A-Za-z][^\n|;]*)/i);
  if (m) {
    const n = leadingWords(m[1], 3);
    if (n) return titleCase(n);
  }
  // 3. "patient Sunil Pawar", "for thalassemia patient Aarav"
  m = text.match(/\b[Pp]atient\s+([A-Z][^\n|;]*)/);
  if (m) {
    const n = leadingWords(m[1], 3, true);
    if (n) return n;
  }
  // 4. "my father Ganesh More admitted ..."
  m = text.match(/\b(?:my|our)\s+(?:father|mother|brother|sister|son|daughter|wife|husband|uncle|aunt|friend|grandfather|grandmother|relative)\s+([A-Z][^\n|;]*)/i);
  if (m) {
    const n = leadingWords(m[1], 3, true);
    if (n) return n;
  }
  return "";
};

const findWard = (text) => {
  const m = text.match(/\b(ICU(?:\s*(?:bed|no\.?)?\s*\d+)?|NICU|PICU|CCU|ward\s*(?:no\.?\s*)?[A-Za-z0-9]+|bed\s*(?:no\.?\s*)?\d+|OT\s*\d*)\b/i);
  return m ? m[1].replace(/\s+/g, " ").trim() : "";
};

const findCondition = (text) => {
  const lab = labelled(text, "reason|condition|diagnosis|case|disease|for");
  if (lab && lab.length <= 60 && !/\d{6,}/.test(lab)) {
    const cleaned = lab.replace(/[.!]+$/, "");
    if (cleaned.length > 2) return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  const found = CONDITIONS.filter((c) => c.re.test(text)).map((c) => c.label);
  return found.slice(0, 2).join(", ");
};

const findPriority = (text) => {
  if (/\b(within|in)\s+(an?|one|1)\s+hours?\b|\bimmediately\b|\bright now\b|\bcritical\b/i.test(text)) return PRIORITIES.immediate;
  if (/\b(within|in)\s+(2|3|two|three)\s+hours?\b/i.test(text)) return PRIORITIES.urgent;
  if (/\b(within|in)\s+(4|5|6|four|five|six)\s+hours?\b|\btoday\b|\btonight\b|\bthis (evening|afternoon)\b/i.test(text)) return PRIORITIES.today;
  return "";
};

const parseRequestText = (input) => {
  // Unicode minus/dashes after a blood group letter become a plain "-"; other dashes become separators
  const text = String(input)
    .replace(/(\b(?:AB|A|B|O))\s*[\u2212\u2013\u2014]/gi, "$1-")
    .replace(/[\u2013\u2014]/g, " | ")
    .replace(/\*/g, " ");

  const hospital = findHospital(text);
  const result = {
    patientName: findPatientName(text),
    bloodGroup: findBloodGroup(text),
    unitsRequired: findUnits(text),
    hospitalName: hospital.name,
    hospitalCity: findCity(text, hospital.phrase),
    ward: findWard(text),
    contactPhone: findPhone(text),
    condition: findCondition(text),
    priority: findPriority(text),
  };

  const missing = [];
  if (!result.patientName) missing.push("patient name");
  if (result.bloodGroup === "UNKNOWN") missing.push("blood group");
  if (!result.unitsRequired) missing.push("units");
  if (!result.hospitalName) missing.push("hospital");
  if (!result.hospitalCity) missing.push("city");
  if (!result.contactPhone) missing.push("contact phone");
  return { ...result, missing };
};

module.exports = { parseRequestText, PRIORITIES, BLOOD_GROUPS };
