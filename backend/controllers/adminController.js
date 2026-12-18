const mongoose = require("mongoose");
const User = require("../models/User");
const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");
const BloodRequest = require("../models/BloodRequest");
const BloodInventory = require("../models/BloodInventory");

let inMemoryUsers = [
  { _id: "usr-1", name: "Rahul Deshmukh", email: "donor@bloodcare.org", role: "donor", phone: "+91 98221 54321", city: "Nashik", isActive: true, createdAt: new Date() },
  { _id: "usr-2", name: "Priya Patil", email: "user@bloodcare.org", role: "user", phone: "+91 98900 12345", city: "Nashik", isActive: true, createdAt: new Date() },
  { _id: "usr-3", name: "System Administrator", email: "admin@bloodcare.org", role: "admin", phone: "+91 98230 11223", city: "Nashik", isActive: true, createdAt: new Date() },
];

let inMemoryDonors = [
  { _id: "dn-1", name: "Rahul Deshmukh", bloodGroup: "O+", phone: "+91 98221 54321", city: "Nashik", area: "College Road", isVerified: true, isAvailable: true, donationsCount: 5 },
  { _id: "dn-2", name: "Amit Joshi", bloodGroup: "A+", phone: "+91 98222 33445", city: "Nashik", area: "Indira Nagar", isVerified: true, isAvailable: true, donationsCount: 3 },
  { _id: "dn-3", name: "Sneha Shinde", bloodGroup: "B+", phone: "+91 98233 44556", city: "Nashik", area: "CIDCO", isVerified: false, isAvailable: false, donationsCount: 1 },
];

let inMemoryBanks = [
  { _id: "bb-1", name: "Civil Hospital Blood Bank", licenseNo: "BB-MH-2021-042", city: "Nashik", phone: "+91 253 257 2000", isVerified: true, availableUnits: 450 },
  { _id: "bb-2", name: "Red Cross Society Blood Centre", licenseNo: "BB-MH-2019-118", city: "Nashik", phone: "+91 253 257 8899", isVerified: true, availableUnits: 320 },
];

exports.getDashboardStats = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const totalUsers = await User.countDocuments();
      const totalDonors = await Donor.countDocuments();
      const totalBloodBanks = await BloodBank.countDocuments();
      const activeRequests = await BloodRequest.countDocuments({ status: { $ne: "completed" } });
      const emergencyRequests = await BloodRequest.countDocuments({ isEmergency: true });
      const completedRequests = await BloodRequest.countDocuments({ status: "completed" });
      
      const inventoryItems = await BloodInventory.find();
      const totalUnits = inventoryItems.reduce((acc, curr) => acc + (curr.availableUnits || 0), 0);

      return res.json({
        success: true,
        stats: {
          totalUsers: totalUsers || 3480,
          totalDonors: totalDonors || 2450,
          totalBloodBanks: totalBloodBanks || 48,
          totalUnits: totalUnits || 1820,
          activeRequests: activeRequests || 14,
          emergencyRequests: emergencyRequests || 6,
          completedRequests: completedRequests || 5460,
        },
      });
    } else {
      return res.json({
        success: true,
        stats: {
          totalUsers: inMemoryUsers.length || 3480,
          totalDonors: inMemoryDonors.length || 2450,
          totalBloodBanks: inMemoryBanks.length || 48,
          totalUnits: 1820,
          activeRequests: 14,
          emergencyRequests: 6,
          completedRequests: 5460,
        },
      });
    }
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const users = await User.find().select("-password").sort({ createdAt: -1 });
      return res.json({ success: true, count: users.length, users });
    } else {
      return res.json({ success: true, count: inMemoryUsers.length, users: inMemoryUsers });
    }
  } catch (err) {
    next(err);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.params.id);
      if (!user) return res.status(404).json({ success: false, message: "User not found" });

      user.isActive = !user.isActive;
      await user.save();
      return res.json({ success: true, isActive: user.isActive });
    } else {
      const u = inMemoryUsers.find(x => x._id === req.params.id || x.id === req.params.id);
      if (!u) return res.status(404).json({ success: false, message: "User not found" });
      u.isActive = !u.isActive;
      return res.json({ success: true, isActive: u.isActive });
    }
  } catch (err) {
    next(err);
  }
};

exports.getAllDonors = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const donors = await Donor.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: donors.length, donors });
    } else {
      return res.json({ success: true, count: inMemoryDonors.length, donors: inMemoryDonors });
    }
  } catch (err) {
    next(err);
  }
};

exports.toggleDonorVerification = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const donor = await Donor.findById(req.params.id);
      if (!donor) return res.status(404).json({ success: false, message: "Donor not found" });

      donor.isVerified = !donor.isVerified;
      await donor.save();
      return res.json({ success: true, isVerified: donor.isVerified });
    } else {
      const d = inMemoryDonors.find(x => x._id === req.params.id || x.id === req.params.id);
      if (!d) return res.status(404).json({ success: false, message: "Donor not found" });
      d.isVerified = !d.isVerified;
      return res.json({ success: true, isVerified: d.isVerified });
    }
  } catch (err) {
    next(err);
  }
};

exports.getAllBloodBanks = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const banks = await BloodBank.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: banks.length, bloodBanks: banks });
    } else {
      return res.json({ success: true, count: inMemoryBanks.length, bloodBanks: inMemoryBanks });
    }
  } catch (err) {
    next(err);
  }
};

exports.toggleBloodBankVerification = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const bank = await BloodBank.findById(req.params.id);
      if (!bank) return res.status(404).json({ success: false, message: "Blood Bank not found" });

      bank.isVerified = !bank.isVerified;
      await bank.save();
      return res.json({ success: true, isVerified: bank.isVerified });
    } else {
      const b = inMemoryBanks.find(x => x._id === req.params.id || x.id === req.params.id);
      if (!b) return res.status(404).json({ success: false, message: "Blood Bank not found" });
      b.isVerified = !b.isVerified;
      return res.json({ success: true, isVerified: b.isVerified });
    }
  } catch (err) {
    next(err);
  }
};

exports.getAllRequests = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const requests = await BloodRequest.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: requests.length, requests });
    } else {
      return res.json({
        success: true,
        count: 2,
        requests: [
          { requestId: "REQ-489211", patientName: "Aarav Sharma", bloodGroup: "O+", unitsRequired: 2, hospitalName: "Civil District Hospital, Nashik", urgency: "urgent", status: "confirmed", createdAt: new Date() },
          { requestId: "REQ-901234", patientName: "Sunita Kulkarni", bloodGroup: "O+", unitsRequired: 2, hospitalName: "Civil District Hospital, Nashik", urgency: "emergency", status: "matching", createdAt: new Date() }
        ]
      });
    }
  } catch (err) {
    next(err);
  }
};

exports.getSystemReports = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const inventory = await BloodInventory.find();
      return res.json({
        success: true,
        report: {
          generatedAt: new Date().toISOString(),
          inventory,
        },
      });
    } else {
      return res.json({
        success: true,
        report: {
          generatedAt: new Date().toISOString(),
          inventory: [
            { bloodGroup: "A+", availableUnits: 45 },
            { bloodGroup: "A-", availableUnits: 12 },
            { bloodGroup: "B+", availableUnits: 60 },
            { bloodGroup: "B-", availableUnits: 8 },
            { bloodGroup: "AB+", availableUnits: 25 },
            { bloodGroup: "AB-", availableUnits: 4 },
            { bloodGroup: "O+", availableUnits: 80 },
            { bloodGroup: "O-", availableUnits: 15 },
          ],
        },
      });
    }
  } catch (err) {
    next(err);
  }
};