const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    patientName: { type: String, required: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    unitsRequired: { type: Number, required: true, min: 1, default: 1 },
    hospitalName: { type: String, required: true },
    hospitalCity: { type: String, required: true, default: "Nashik" },
    hospitalArea: { type: String, default: "" },
    urgency: {
      type: String,
      enum: ["standard", "urgent", "emergency"],
      default: "urgent",
    },
    isEmergency: { type: Boolean, default: false },
    requiredDate: { type: Date, default: Date.now },
    contactPhone: { type: String, required: true },
    contactEmail: { type: String },
    clinicalReason: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: ["requested", "matching", "found", "confirmed", "collected", "completed"],
      default: "requested",
    },
    assignedBloodBank: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank" },
    assignedDonor: { type: mongoose.Schema.Types.ObjectId, ref: "Donor" },
    // Donors alerted about this request and how they responded (see services/alertService.js)
    alerts: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BloodRequest", bloodRequestSchema);