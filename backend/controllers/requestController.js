const mongoose = require("mongoose");
const BloodRequest = require("../models/BloodRequest");
const Donor = require("../models/Donor");
const { isCompatible } = require("../utils/bloodCompatibility");
const { dispatchAlerts, resolveDonor, summarizeAlerts, publicRequest } = require("../services/alertService");

// In-memory fallback repository when MongoDB server is not running
let inMemoryRequests = [
  {
    requestId: "REQ-489211",
    patientName: "Aarav Sharma",
    bloodGroup: "O+",
    unitsRequired: 2,
    hospitalName: "Civil District Hospital, Nashik",
    hospitalCity: "Nashik",
    hospitalArea: "Main Wing",
    urgency: "urgent",
    status: "confirmed",
    contactPhone: "9823012345",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    requestId: "REQ-901234",
    patientName: "Sunita Kulkarni",
    bloodGroup: "O+",
    unitsRequired: 2,
    hospitalName: "Civil District Hospital, Nashik",
    hospitalCity: "Nashik",
    hospitalArea: "Emergency ICU",
    urgency: "emergency",
    isEmergency: true,
    status: "matching",
    contactPhone: "9876543210",
    createdAt: new Date().toISOString(),
  },
];

// Create blood request
exports.createRequest = async (req, res, next) => {
  try {
    const {
      patientName,
      bloodGroup,
      unitsRequired,
      hospitalName,
      hospitalCity,
      hospitalArea,
      urgency,
      isEmergency,
      requiredDate,
      contactPhone,
      contactEmail,
      clinicalReason,
      notes,
      lat,
      lng,
    } = req.body;

    const requestId = "REQ-" + Math.floor(100000 + Math.random() * 900000);

    const requestObj = {
      requestId,
      userId: req.user ? req.user._id : undefined,
      patientName,
      bloodGroup,
      unitsRequired: unitsRequired || 1,
      hospitalName,
      hospitalCity: hospitalCity || "Nashik",
      hospitalArea,
      urgency: urgency || "urgent",
      isEmergency: isEmergency || urgency === "emergency",
      requiredDate: requiredDate || new Date(),
      contactPhone,
      contactEmail,
      clinicalReason,
      notes,
      status: "matching",
      createdAt: new Date(),
    };

    // Optional hospital coordinates improve donor ranking (used for matching only)
    const matchInput = { ...requestObj };
    if (lat != null && lng != null) {
      matchInput.lat = Number(lat);
      matchInput.lng = Number(lng);
    }

    // Alert compatible donors. A failure here must never block the request itself.
    let alerts = [];
    try {
      alerts = await dispatchAlerts(matchInput);
    } catch (alertErr) {
      console.warn(`[Alerts]: matching failed for ${requestId}: ${alertErr.message}`);
    }

    if (mongoose.connection.readyState === 1) {
      requestObj.alerts = alerts;
      const newRequest = await BloodRequest.create(requestObj);
      return res
        .status(201)
        .json({ success: true, request: publicRequest(newRequest), alertSummary: summarizeAlerts(alerts) });
    } else {
      requestObj.alerts = alerts;
      inMemoryRequests.unshift(requestObj);
      return res
        .status(201)
        .json({ success: true, request: publicRequest(requestObj), alertSummary: summarizeAlerts(alerts) });
    }
  } catch (err) {
    next(err);
  }
};

// Get all requests
exports.getRequests = async (req, res, next) => {
  try {
    const { group, urgency, status } = req.query;

    if (mongoose.connection.readyState === 1) {
      let query = {};
      if (group) query.bloodGroup = group;
      if (urgency) query.urgency = urgency;
      if (status) query.status = status;

      const requests = await BloodRequest.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, count: requests.length, requests: requests.map(publicRequest) });
    } else {
      let filtered = [...inMemoryRequests];
      if (group) filtered = filtered.filter((r) => r.bloodGroup === group);
      if (urgency) filtered = filtered.filter((r) => r.urgency === urgency);
      if (status) filtered = filtered.filter((r) => r.status === status);
      return res.json({ success: true, count: filtered.length, requests: filtered.map(publicRequest) });
    }
  } catch (err) {
    next(err);
  }
};

// Get single request by ID
exports.getRequestById = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const request = await BloodRequest.findOne({
        $or: [{ requestId: req.params.id }, { _id: mongoose.isValidObjectId(req.params.id) ? req.params.id : undefined }],
      });
      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }
      return res.json({ success: true, request: publicRequest(request) });
    } else {
      const request = inMemoryRequests.find(
        (r) => r.requestId === req.params.id || r._id === req.params.id || r.id === req.params.id
      );
      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }
      return res.json({ success: true, request: publicRequest(request) });
    }
  } catch (err) {
    next(err);
  }
};

// Update request status
exports.updateRequestStatus = async (req, res, next) => {
  try {
    const { status, assignedBloodBank, assignedDonor } = req.body;

    if (mongoose.connection.readyState === 1) {
      const request = await BloodRequest.findOneAndUpdate(
        { requestId: req.params.id },
        { status, assignedBloodBank, assignedDonor },
        { new: true }
      );
      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }
      return res.json({ success: true, request });
    } else {
      const idx = inMemoryRequests.findIndex((r) => r.requestId === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }
      if (status) inMemoryRequests[idx].status = status;
      if (assignedBloodBank) inMemoryRequests[idx].assignedBloodBank = assignedBloodBank;
      if (assignedDonor) inMemoryRequests[idx].assignedDonor = assignedDonor;
      return res.json({ success: true, request: inMemoryRequests[idx] });
    }
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------------------------------
// Donor alerts
// ---------------------------------------------------------------------------

const findRequestForUpdate = async (id) => {
  if (mongoose.connection.readyState === 1) return BloodRequest.findOne({ requestId: id });
  return inMemoryRequests.find((r) => r.requestId === id) || null;
};

// Requests this donor was alerted about (or answered), newest first
exports.getMyAlerts = async (req, res, next) => {
  try {
    const donor = await resolveDonor(req.user);
    if (!donor) return res.json({ success: true, alerts: [] });
    const donorId = String(donor._id);

    let requests;
    if (mongoose.connection.readyState === 1) {
      requests = await BloodRequest.find({ "alerts.donorId": donorId }).sort({ createdAt: -1 }).limit(50);
    } else {
      requests = inMemoryRequests.filter((r) => (r.alerts || []).some((a) => a.donorId === donorId));
    }

    const alerts = requests.map((r) => {
      const mine = (r.alerts || []).find((a) => a.donorId === donorId);
      return {
        requestId: r.requestId,
        bloodGroup: r.bloodGroup,
        unitsRequired: r.unitsRequired,
        hospitalName: r.hospitalName,
        hospitalCity: r.hospitalCity,
        hospitalArea: r.hospitalArea,
        urgency: r.urgency,
        requestStatus: r.status,
        contactPhone: r.contactPhone,
        createdAt: r.createdAt,
        myStatus: mine.status,
        sentAt: mine.sentAt,
        respondedAt: mine.respondedAt || null,
        distanceKm: mine.distanceKm ?? null,
      };
    });

    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) {
    next(err);
  }
};

// Donor answers an alert: { response: "accept" | "decline" }
exports.respondToRequest = async (req, res, next) => {
  try {
    const { response } = req.body;
    if (response !== "accept" && response !== "decline") {
      return res.status(400).json({ success: false, message: 'response must be "accept" or "decline"' });
    }

    const donor = await resolveDonor(req.user);
    if (!donor) {
      return res.status(403).json({ success: false, message: "Only registered donors can respond to requests" });
    }

    const request = await findRequestForUpdate(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });

    if (!isCompatible(donor.bloodGroup, request.bloodGroup)) {
      return res
        .status(400)
        .json({ success: false, message: `Your blood group (${donor.bloodGroup}) is not compatible with this request` });
    }

    const donorId = String(donor._id);
    const alerts = request.alerts || [];
    let entry = alerts.find((a) => a.donorId === donorId);
    if (!entry) {
      // Donor found the request on their own (not alerted); record it the same way
      entry = {
        donorId,
        donorName: donor.name,
        bloodGroup: donor.bloodGroup,
        area: donor.area || "",
        distanceKm: null,
        status: "sent",
        emailStatus: "none",
        sentAt: new Date().toISOString(),
      };
      alerts.push(entry);
    }

    entry.status = response === "accept" ? "accepted" : "declined";
    entry.respondedAt = new Date().toISOString();

    if (response === "accept") {
      if (request.status === "requested" || request.status === "matching") request.status = "found";
      if (!request.assignedDonor) {
        request.assignedDonor = mongoose.isValidObjectId(donorId) ? donorId : { _id: donorId, name: donor.name };
      }
    }

    request.alerts = alerts;
    if (typeof request.markModified === "function") request.markModified("alerts");
    if (typeof request.save === "function") await request.save();

    res.json({ success: true, myStatus: entry.status, request: publicRequest(request) });
  } catch (err) {
    next(err);
  }
};
