const mongoose = require("mongoose");
const User = require("../models/User");
const Donor = require("../models/Donor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || "college_blood_donation_secret_key", {
    expiresIn: "30d",
  });
};

const demoUsers = [
  { id: "demo-admin", name: "System Administrator", email: "admin@bloodcare.org", role: "admin", phone: "+91 98230 11223", city: "Nashik" },
  { id: "demo-donor", name: "Rahul Deshmukh", email: "donor@bloodcare.org", role: "donor", phone: "+91 98221 54321", city: "Nashik", bloodGroup: "O+", isAvailable: true },
  { id: "demo-bank", name: "LifeLine Blood Bank", email: "bank@bloodcare.org", role: "blood_bank", phone: "+91 253 257 8899", city: "Nashik" },
  { id: "demo-user", name: "Priya Patil", email: "user@bloodcare.org", role: "user", phone: "+91 98900 12345", city: "Nashik" },
];

// Register User or Donor
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, city, bloodGroup, age, gender, weight, area } = req.body;

    if (mongoose.connection.readyState === 1) {
      let existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: "Email already registered" });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role || "user",
        phone,
        city: city || "Nashik",
      });

      // If registering as donor, create associated Donor profile
      if (role === "donor" && bloodGroup) {
        await Donor.create({
          userId: user._id,
          name,
          email: user.email,
          phone,
          bloodGroup,
          age: age || 22,
          gender: gender || "male",
          weight: weight || 65,
          city: city || "Nashik",
          area: area || "",
          isAvailable: true,
        });
      }

      const token = generateToken(user._id, user.role);

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          city: user.city,
          bloodGroup,
        },
      });
    } else {
      const existing = demoUsers.find(u => u.email === email.toLowerCase());
      if (existing) {
        return res.status(400).json({ success: false, message: "Email already registered" });
      }
      const newUser = {
        id: "user-" + Date.now(),
        name,
        email: email.toLowerCase(),
        role: role || "user",
        phone,
        city: city || "Nashik",
        bloodGroup: bloodGroup || "O+",
        isAvailable: true,
      };
      demoUsers.push(newUser);
      const token = generateToken(newUser.id, newUser.role);
      return res.status(201).json({
        success: true,
        token,
        user: newUser,
      });
    }
  } catch (err) {
    next(err);
  }
};

// Login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password" });
    }

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }

      const token = generateToken(user._id, user.role);

      // If donor, fetch blood group
      let donorProfile = null;
      if (user.role === "donor") {
        donorProfile = await Donor.findOne({ userId: user._id });
      }

      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          city: user.city,
          bloodGroup: donorProfile?.bloodGroup || "O+",
          isAvailable: donorProfile?.isAvailable !== false,
        },
      });
    } else {
      const user = demoUsers.find(u => u.email === email.toLowerCase());
      if (!user) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
      }

      const token = generateToken(user.id, user.role);
      return res.json({
        success: true,
        token,
        user,
      });
    }
  } catch (err) {
    next(err);
  }
};

// Get current user profile
exports.getMe = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(req.user.id).select("-password");
      return res.json({ success: true, user });
    } else {
      const user = demoUsers.find(u => u.id === req.user?.id) || {
        id: req.user?.id || "demo-user",
        name: req.user?.name || "Demo User",
        email: req.user?.email || "user@bloodcare.org",
        role: req.user?.role || "user",
      };
      return res.json({ success: true, user });
    }
  } catch (err) {
    next(err);
  }
};