const mongoose = require("mongoose");
const Donor = require("../models/Donor");
const defaultDonors = require("../data/defaultDonors");
const { isCompatible } = require("../utils/bloodCompatibility");
const { calculateDistance } = require("../utils/distanceCalculator");
const mailer = require("../utils/mailer");

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const MAX_ALERTS = { emergency: 10, urgent: 5 };
const MAX_RADIUS_KM = 50;

const dbReady = () => mongoose.connection.readyState === 1;
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s) => String(s || "").trim().toLowerCase();

// Whole-blood rest period: 90 days (men) / 120 days (women)
const isRested = (donor) => {
  if (!donor.lastDonationDate) return true;
  const restDays = donor.gender === "female" ? 120 : 90;
  const days = (Date.now() - new Date(donor.lastDonationDate).getTime()) / 86400000;
  return days >= restDays;
};

const shouldAlert = (request) =>
  request.isEmergency === true || request.urgency === "emergency" || request.urgency === "urgent";

// Candidate donors from MongoDB, or the demo directory when the database is down
const loadCandidates = async (request) => {
  const groups = BLOOD_GROUPS.filter((g) => isCompatible(g, request.bloodGroup));
  if (dbReady()) {
    const query = { isAvailable: true, bloodGroup: { $in: groups } };
    if (request.hospitalCity) query.city = new RegExp(`^${escapeRegex(request.hospitalCity.trim())}$`, "i");
    return (await Donor.find(query)).map((d) => d.toObject());
  }
  return defaultDonors.filter(
    (d) =>
      d.isAvailable &&
      groups.includes(d.bloodGroup) &&
      (!request.hospitalCity || norm(d.city) === norm(request.hospitalCity))
  );
};

/**
 * Rank compatible, available, rested donors for a request. Best match first.
 * Exact blood group beats a merely compatible one, then same area, then distance
 * (when the request carries coordinates), then experience.
 */
const findMatchingDonors = async (request) => {
  const candidates = await loadCandidates(request);
  const hasCoords = request.lat != null && request.lng != null;

  return candidates
    .filter((d) => d.isVerified !== false && isRested(d))
    .filter((d) => !request.userId || String(d.userId || "") !== String(request.userId))
    .map((d) => {
      const distanceKm = hasCoords && d.location
        ? calculateDistance(Number(request.lat), Number(request.lng), d.location.lat, d.location.lng)
        : null;
      let score = 0;
      if (d.bloodGroup === request.bloodGroup) score += 100;
      if (request.hospitalArea && norm(d.area) && norm(request.hospitalArea).includes(norm(d.area))) score += 30;
      if (distanceKm !== null) score += Math.max(0, 50 - distanceKm);
      score += Math.min(d.donationCount || 0, 10);
      return { donor: d, distanceKm, score };
    })
    .filter((m) => m.distanceKm === null || m.distanceKm <= MAX_RADIUS_KM)
    .sort((a, b) => b.score - a.score);
};

const buildEmail = (request, donor) => {
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const subject = `${request.urgency === "emergency" ? "EMERGENCY" : "URGENT"}: ${request.bloodGroup} blood needed at ${request.hospitalName}`;
  const text = [
    `Hello ${donor.name},`,
    "",
    `A patient needs ${request.unitsRequired} unit(s) of ${request.bloodGroup} blood at ${request.hospitalName}${request.hospitalCity ? ", " + request.hospitalCity : ""}.`,
    `Your blood group (${donor.bloodGroup}) is compatible and you are marked available.`,
    "",
    `If you can help, log in and respond here: ${appUrl}/donor/notifications`,
    "",
    "If you are unwell or cannot donate right now, please ignore this message.",
    "- BloodCare Donation Network",
  ].join("\n");
  return { subject, text };
};

// Fire-and-forget: a slow or failing mail server must never delay or break the request
const sendEmailsInBackground = (request, matches) => {
  matches
    .filter((m) => m.donor.email)
    .forEach((m) => {
      const { subject, text } = buildEmail(request, m.donor);
      mailer.sendMail({ to: m.donor.email, subject, text }).catch((err) => {
        console.warn(`[Alerts]: email to donor ${m.donor._id} failed: ${err.message}`);
      });
    });
};

/**
 * Find matching donors for a new request and return the alert records to store on it.
 * Returns [] for standard-urgency requests or when nobody matches.
 */
const dispatchAlerts = async (request) => {
  if (!shouldAlert(request)) return [];

  const limit = MAX_ALERTS[request.urgency === "emergency" || request.isEmergency ? "emergency" : "urgent"];
  const matches = (await findMatchingDonors(request)).slice(0, limit);
  if (!matches.length) return [];

  const emailReady = mailer.isConfigured();
  const now = new Date().toISOString();
  const alerts = matches.map((m) => ({
    donorId: String(m.donor._id),
    donorName: m.donor.name,
    bloodGroup: m.donor.bloodGroup,
    area: m.donor.area || "",
    distanceKm: m.distanceKm,
    status: "sent",
    emailStatus: !emailReady ? "not_configured" : m.donor.email ? "queued" : "no_email",
    sentAt: now,
  }));

  if (emailReady) sendEmailsInBackground(request, matches);
  return alerts;
};

// Which donor profile does the logged-in user correspond to?
const resolveDonor = async (user) => {
  if (!user) return null;
  const userId = String(user._id || user.id || "");
  if (dbReady()) {
    let donor = null;
    if (mongoose.isValidObjectId(userId)) donor = await Donor.findOne({ userId });
    if (!donor && user.email) donor = await Donor.findOne({ email: user.email });
    return donor ? donor.toObject() : null;
  }
  return (
    defaultDonors.find((d) => (d.userId && d.userId === userId) || (user.email && d.email === user.email)) || null
  );
};

const summarizeAlerts = (alerts = []) => ({
  alerted: alerts.length,
  accepted: alerts.filter((a) => a.status === "accepted").length,
  declined: alerts.filter((a) => a.status === "declined").length,
  pending: alerts.filter((a) => a.status === "sent").length,
});

// Request as safe to show publicly: counts and first names only, never the full alert list
const publicRequest = (request) => {
  const obj = typeof request.toObject === "function" ? request.toObject() : { ...request };
  const alerts = obj.alerts || [];
  delete obj.alerts;
  obj.alertStats = summarizeAlerts(alerts);
  obj.acceptedDonors = alerts
    .filter((a) => a.status === "accepted")
    .map((a) => ({ name: String(a.donorName || "Donor").split(" ")[0], bloodGroup: a.bloodGroup }));
  return obj;
};

module.exports = { findMatchingDonors, dispatchAlerts, resolveDonor, summarizeAlerts, publicRequest, isRested };
