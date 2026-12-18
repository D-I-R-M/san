const mongoose = require("mongoose");

const bloodBankSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    city: { type: String, required: true, default: "Nashik" },
    area: { type: String, required: true },
    phone: { type: String, required: true },
    operatingHours: { type: String, default: "24 Hours / 7 Days" },
    license: { type: String, required: true },
    hasComponents: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true },
    location: {
      lat: { type: Number, default: 19.9975 },
      lng: { type: Number, default: 73.7898 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BloodBank", bloodBankSchema);