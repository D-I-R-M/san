const mongoose = require("mongoose");

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: "Multi-Specialty Hospital" },
    city: { type: String, required: true, default: "Nashik" },
    area: { type: String, required: true },
    emergencyPhone: { type: String, required: true },
    beds: { type: String },
    hasBloodStorage: { type: Boolean, default: true },
    location: {
      lat: { type: Number, default: 19.9975 },
      lng: { type: Number, default: 73.7898 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Hospital", hospitalSchema);