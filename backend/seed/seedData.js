const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("../models/User");
const Donor = require("../models/Donor");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");
const BloodRequest = require("../models/BloodRequest");
const Hospital = require("../models/Hospital");

dotenv.config();

const seed = async () => {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/blood_donation_db";
  try {
    await mongoose.connect(uri);
    console.log("[MongoDB Connected for Seeding]");

    // Clear existing collections
    await User.deleteMany({});
    await Donor.deleteMany({});
    await BloodBank.deleteMany({});
    await BloodInventory.deleteMany({});
    await BloodRequest.deleteMany({});
    await Hospital.deleteMany({});

    console.log("Cleared old data collections...");

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("password123", salt);

    // 1. Seed Users
    const admin = await User.create({
      name: "System Administrator",
      email: "admin@bloodcare.org",
      password: passwordHash,
      role: "admin",
      phone: "1800119999",
      city: "Nashik",
    });

    const donorUser = await User.create({
      name: "Rahul Sharma",
      email: "donor@bloodcare.org",
      password: passwordHash,
      role: "donor",
      phone: "9823012345",
      city: "Nashik",
    });

    const bankUser = await User.create({
      name: "Nashik Red Cross Staff",
      email: "bank@bloodcare.org",
      password: passwordHash,
      role: "bloodbank",
      phone: "02532578901",
      city: "Nashik",
    });

    const patientUser = await User.create({
      name: "Pooja Verma",
      email: "user@bloodcare.org",
      password: passwordHash,
      role: "user",
      phone: "9876543210",
      city: "Nashik",
    });

    console.log("Users created successfully.");

    // 2. Seed Donor Profile
    await Donor.create({
      userId: donorUser._id,
      name: donorUser.name,
      email: donorUser.email,
      phone: donorUser.phone,
      bloodGroup: "O+",
      age: 23,
      gender: "male",
      weight: 68,
      city: "Nashik",
      area: "College Road",
      isAvailable: true,
      donationCount: 6,
      lastDonationDate: new Date("2024-04-10"),
      location: { lat: 19.9975, lng: 73.7898 },
    });

    // 3. Seed Blood Banks & Inventory
    const bank1 = await BloodBank.create({
      name: "Nashik Red Cross Blood Centre",
      city: "Nashik",
      area: "Old Agra Road, Near Collector Office",
      phone: "0253-2578901",
      operatingHours: "24 Hours / 7 Days",
      license: "SBTC/MH/NSK/042",
      location: { lat: 19.9975, lng: 73.7898 },
    });

    const bank2 = await BloodBank.create({
      name: "Civil District Hospital Blood Bank",
      city: "Nashik",
      area: "Civil Hospital Compound",
      phone: "0253-2571234",
      operatingHours: "24 Hours / 7 Days",
      license: "GOV/MH/NSK/001",
      location: { lat: 20.005, lng: 73.765 },
    });

    const groups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    for (const g of groups) {
      await BloodInventory.create({
        bloodBankId: bank1._id,
        bloodGroup: g,
        availableUnits: g.includes("-") ? 4 : 25,
        reservedUnits: 2,
      });
      await BloodInventory.create({
        bloodBankId: bank2._id,
        bloodGroup: g,
        availableUnits: g.includes("-") ? 3 : 30,
        reservedUnits: 4,
      });
    }

    // 4. Seed Blood Requests
    await BloodRequest.create({
      requestId: "REQ-489211",
      userId: patientUser._id,
      patientName: "Aarav Sharma",
      bloodGroup: "O+",
      unitsRequired: 2,
      hospitalName: "Civil District Hospital, Nashik",
      hospitalCity: "Nashik",
      urgency: "urgent",
      status: "confirmed",
      contactPhone: "9823012345",
      assignedBloodBank: bank1._id,
    });

    await BloodRequest.create({
      requestId: "REQ-901234",
      userId: patientUser._id,
      patientName: "Sunita Kulkarni",
      bloodGroup: "O+",
      unitsRequired: 2,
      hospitalName: "Civil District Hospital, Nashik",
      hospitalCity: "Nashik",
      urgency: "emergency",
      isEmergency: true,
      status: "matching",
      contactPhone: "9876543210",
    });

    console.log("Seed data successfully populated!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err.message);
    process.exit(1);
  }
};

seed();