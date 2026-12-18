const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: "Donor", required: true },
    bloodBankId: { type: mongoose.Schema.Types.ObjectId, ref: "BloodBank" },
    unitsDonated: { type: Number, default: 1 },
    bloodGroup: { type: String, required: true },
    donationDate: { type: Date, default: Date.now },
    certificateNo: { type: String, unique: true },
    status: { type: String, default: "verified" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", donationSchema);