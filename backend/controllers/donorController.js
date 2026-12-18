const mongoose = require("mongoose");
const Donor = require("../models/Donor");
const { isCompatible } = require("../utils/bloodCompatibility");
const { calculateDistance } = require("../utils/distanceCalculator");

const DEFAULT_DONORS = [
  {
    _id: "dn-1",
    name: "Rahul Sharma",
    bloodGroup: "O+",
    city: "Nashik",
    area: "College Road",
    isAvailable: true,
    donationCount: 6,
    lastDonationDate: "2024-05-10",
    phone: "9823012345",
    location: { lat: 19.998, lng: 73.785 },
  },
  {
    _id: "dn-2",
    name: "Snehal Kulkarni",
    bloodGroup: "A+",
    city: "Nashik",
    area: "Gangapur Road",
    isAvailable: true,
    donationCount: 4,
    lastDonationDate: "2024-04-18",
    phone: "9876543210",
    location: { lat: 20.009, lng: 73.768 },
  },
  {
    _id: "dn-3",
    name: "Vikram Patil",
    bloodGroup: "B+",
    city: "Nashik",
    area: "Panchavati",
    isAvailable: true,
    donationCount: 8,
    lastDonationDate: "2024-03-22",
    phone: "9822112233",
    location: { lat: 20.015, lng: 73.801 },
  },
];

// MongoDB documents have toObject(); the in-memory demo donors are already plain objects
const plain = (d) => (typeof d.toObject === "function" ? d.toObject() : { ...d });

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
        return { ...plain(d), distance: dist };
      });

      if (radius) {
        const rad = parseFloat(radius);
        donors = donors.filter((d) => d.distance === null || d.distance <= rad);
      }

      donors.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    // Protect donor privacy: mask phone number except last 4 digits
    const sanitized = donors.map((d) => {
      const item = d.distance !== undefined ? d : plain(d);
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