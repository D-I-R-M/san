const mongoose = require("mongoose");
const BloodRequest = require("../models/BloodRequest");
const Donor = require("../models/Donor");
const { isCompatible } = require("../utils/bloodCompatibility");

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
    } = req.body;

    const requestId = "REQ-" + Math.floor(100000 + Math.random() * 900000);

    const requestObj = {
      requestId,
      userId: req.user ? req.user._id : undefined,
      // Optional on the emergency form: the patient's name may not be known yet
      patientName: (typeof patientName === "string" && patientName.trim()) || "Not provided",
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

    if (mongoose.connection.readyState === 1) {
      const newRequest = await BloodRequest.create(requestObj);
      return res.status(201).json({ success: true, request: newRequest });
    } else {
      inMemoryRequests.unshift(requestObj);
      return res.status(201).json({ success: true, request: requestObj });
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
      return res.json({ success: true, count: requests.length, requests });
    } else {
      let filtered = [...inMemoryRequests];
      if (group) filtered = filtered.filter((r) => r.bloodGroup === group);
      if (urgency) filtered = filtered.filter((r) => r.urgency === urgency);
      if (status) filtered = filtered.filter((r) => r.status === status);
      return res.json({ success: true, count: filtered.length, requests: filtered });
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
      return res.json({ success: true, request });
    } else {
      const request = inMemoryRequests.find(
        (r) => r.requestId === req.params.id || r._id === req.params.id || r.id === req.params.id
      );
      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }
      return res.json({ success: true, request });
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
// Open (not completed) requests, for the AI insights report (works with or without MongoDB)
exports.getOpenRequestSnapshot = async () => {
  const fields = ["bloodGroup", "unitsRequired", "urgency", "isEmergency", "status"];
  const rows =
    mongoose.connection.readyState === 1
      ? await BloodRequest.find({ status: { $ne: "completed" } }).select(fields.join(" ")).limit(500)
      : inMemoryRequests.filter((r) => r.status !== "completed");
  return rows.map((r) => Object.fromEntries(fields.map((f) => [f, r[f]])));
};
