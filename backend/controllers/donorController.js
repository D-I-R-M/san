const mongoose = require("mongoose");
const Donor = require("../models/Donor");
const { isCompatible } = require("../utils/bloodCompatibility");
const { calculateDistance } = require("../utils/distanceCalculator");

const DEFAULT_DONORS = require("../data/defaultDonors");

// Search donors with smart compatibility and distance ranking
exports.getDonors = async (req, res, next) => {
  try {
    const { group, city, lat, lng, radius } = req.query;

    let donors = [];
    if (mongoose.connection.readyState === 1) {
      let query = { isAvailable: true };
      if (city) query.city = new RegExp(city, "i");
      donors = await Donor.find(query);
    } else {
      donors = DEFAULT_DONORS.filter(d => d.isAvailable);
      if (city) donors = donors.filter(d => d.city.toLowerCase().includes(city.toLowerCase()));
    }

    // Filter by compatibility if group is provided
    if (group && group !== "All") {
      donors = donors.filter(
        (d) => d.bloodGroup === group || isCompatible(d.bloodGroup, group)
      );
    }

    // Distance ranking if user coords provided
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      donors = donors.map((d) => {
        const dist = calculateDistance(userLat, userLng, d.location.lat, d.location.lng);
        return { ...d.toObject(), distance: dist };
      });

      if (radius) {
        const rad = parseFloat(radius);
        donors = donors.filter((d) => d.distance === null || d.distance <= rad);
      }

      donors.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    // Protect donor privacy: mask phone number except last 4 digits
    const sanitized = donors.map((d) => {
      const item = d.distance !== undefined ? d : d.toObject();
      const rawPhone = item.phone || "9823000000";
      return {
        ...item,
        phone: rawPhone.slice(0, 3) + "XXXX" + rawPhone.slice(-3),
      };
    });

    res.json({ success: true, count: sanitized.length, donors: sanitized });
  } catch (err) {
    next(err);
  }
};

// Toggle availability
exports.toggleAvailability = async (req, res, next) => {
  try {
    let donor = await Donor.findOne({ userId: req.user._id });
    if (!donor) {
      donor = await Donor.findOne({ email: req.user.email });
    }
    if (!donor) {
      return res.json({ success: true, isAvailable: true });
    }

    donor.isAvailable = !donor.isAvailable;
    await donor.save();

    res.json({ success: true, isAvailable: donor.isAvailable });
  } catch (err) {
    next(err);
  }
};

// Get current donor profile
exports.getDonorProfile = async (req, res, next) => {
  try {
    let donor = await Donor.findOne({ userId: req.user._id });
    if (!donor) {
      donor = await Donor.findOne({ email: req.user.email });
    }
    res.json({ success: true, donor });
  } catch (err) {
    next(err);
  }
};

// Update donor profile
exports.updateDonorProfile = async (req, res, next) => {
  try {
    const { name, phone, city, area, isAvailable, age, weight } = req.body;
    let donor = await Donor.findOne({ userId: req.user._id });
    if (!donor) {
      donor = await Donor.findOne({ email: req.user.email });
    }

    if (donor) {
      if (name) donor.name = name;
      if (phone) donor.phone = phone;
      if (city) donor.city = city;
      if (area !== undefined) donor.area = area;
      if (isAvailable !== undefined) donor.isAvailable = isAvailable;
      if (age) donor.age = age;
      if (weight) donor.weight = weight;
      await donor.save();
    }

    res.json({ success: true, donor });
  } catch (err) {
    next(err);
  }
};