const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    age: { type: Number, required: true, min: 18, max: 65 },
    gender: { type: String, enum: ["male", "female", "other"], default: "male" },
    weight: { type: Number, required: true, min: 50 },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    city: { type: String, required: true, default: "Nashik" },
    area: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
    donationCount: { type: Number, default: 0 },
    lastDonationDate: { type: Date },
    location: {
      lat: { type: Number, default: 19.9975 },
      lng: { type: Number, default: 73.7898 },
    },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donor", donorSchema);