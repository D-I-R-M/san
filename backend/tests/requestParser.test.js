// Fast fill (offline parser) quality check. Run: npm test
const test = require("node:test");
const assert = require("node:assert");
const { parseRequestText } = require("../utils/requestParser");

const CASES = [
  {
    text: "Patient Sunil Pawar needs 3 units O negative at Civil Hospital in Nashik, ICU bed 4, road accident. Call 98230 12345",
    want: { patientName: "Sunil Pawar", bloodGroup: "O-", unitsRequired: 3, hospitalName: "Civil Hospital", hospitalCity: "Nashik", contactPhone: "9823012345", condition: "accident" },
  },
  {
    text: "urgent need b+ blood 2 unit at apollo hospital nashik contact 9876543210 patient name ramesh patil",
    want: { patientName: "Ramesh Patil", bloodGroup: "B+", unitsRequired: 2, hospitalName: "Apollo Hospital", hospitalCity: "Nashik", contactPhone: "9876543210" },
  },
  {
    text: "Need O-ve blood urgently.\nPatient: Ramesh Kumar\nHospital: Wockhardt Hospital, Nashik\nUnits: 2\nContact: +91 98765 43210",
    want: { patientName: "Ramesh Kumar", bloodGroup: "O-", unitsRequired: 2, hospitalName: "Wockhardt Hospital", hospitalCity: "Nashik", contactPhone: "+919876543210" },
  },
  {
    text: "AB positive 4 bottles required for surgery at KEM Hospital Mumbai. Call Priya 9820012345",
    want: { bloodGroup: "AB+", unitsRequired: 4, hospitalName: "KEM Hospital", hospitalCity: "Mumbai", contactPhone: "9820012345", condition: "surgery" },
  },
  {
    text: "*URGENT* Blood Group: A+ve | Units: two | Pt name: Meena Joshi | Location: Sahyadri Hospital, Pune | Reason: delivery complication | Mob: 9922334455",
    want: { patientName: "Meena Joshi", bloodGroup: "A+", unitsRequired: 2, hospitalName: "Sahyadri Hospital", hospitalCity: "Pune", contactPhone: "9922334455", condition: "delivery" },
  },
  {
    text: "Required 1 pint B neg for thalassemia patient Aarav (age 8) at Rotary Blood Bank, Nashik. contact no 0253-2578901",
    want: { patientName: "Aarav", bloodGroup: "B-", unitsRequired: 1, hospitalName: "Rotary Blood Bank", hospitalCity: "Nashik", contactPhone: "02532578901", condition: "thalassemia" },
  },
  {
    text: "Dengue patient platelets needed, O+ , Six Sigma Hospital Nashik Road, ward 5. Patient Kavita Deshmukh. 98500 11223",
    want: { patientName: "Kavita Deshmukh", bloodGroup: "O+", hospitalName: "Six Sigma Hospital", hospitalCity: "Nashik", contactPhone: "9850011223", condition: "dengue" },
  },
  {
    text: "need blood fast please help",
    want: {},
  },
  {
    text: "My father Ganesh More admitted in Ruby Hall Clinic pune for heart surgery needs 3 units of A negative tomorrow morning. Please call me on 9011223344",
    want: { patientName: "Ganesh More", bloodGroup: "A-", unitsRequired: 3, hospitalName: "Ruby Hall Clinic", hospitalCity: "Pune", contactPhone: "9011223344", condition: "surgery" },
  },
  {
    text: "B− (negative) 2 units at Lilavati Hospital, Mumbai — accident case. Name: Rohit Shinde, ph: 98-200-55-666",
    want: { patientName: "Rohit Shinde", bloodGroup: "B-", unitsRequired: 2, hospitalName: "Lilavati Hospital", hospitalCity: "Mumbai", contactPhone: "9820055666", condition: "accident" },
  },
];

const norm = (v) => String(v ?? "").toLowerCase().replace(/\s+/g, " ").trim();
const FIELDS = ["patientName", "bloodGroup", "unitsRequired", "hospitalName", "hospitalCity", "contactPhone", "condition"];
const isEmpty = (v) => v === "" || v === 0 || v === "UNKNOWN" || v == null;

CASES.forEach((c, i) => {
  test(`message ${i + 1}: ${c.text.slice(0, 50)}`, () => {
    const got = parseRequestText(c.text);
    for (const f of FIELDS) {
      const want = c.want[f];
      if (want === undefined) {
        assert.ok(isEmpty(got[f]), `${f} should stay empty but got "${got[f]}"`);
      } else if (f === "condition") {
        assert.ok(norm(got[f]).includes(norm(want)), `${f}: want "${want}" got "${got[f]}"`);
      } else if (f === "unitsRequired") {
        assert.strictEqual(got[f], want, `${f}`);
      } else {
        assert.strictEqual(norm(got[f]), norm(want), `${f}`);
      }
    }
  });
});

test("prefers the real blood group over a phrase like 'A positive attitude'", () => {
  assert.strictEqual(parseRequestText("A positive attitude helps. Needs 1 unit B+ at City Care Clinic").bloodGroup, "B+");
});

test("reads the timeline", () => {
  assert.strictEqual(parseRequestText("O+ needed within 2 hours").priority, "Urgent (< 3 Hours)");
  assert.strictEqual(parseRequestText("O+ needed tonight").priority, "Today (< 6 Hours)");
  assert.strictEqual(parseRequestText("O+ needed").priority, "");
});
