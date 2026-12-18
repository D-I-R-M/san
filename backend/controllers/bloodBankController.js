const mongoose = require("mongoose");
const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");

exports.getBloodBanks = async (req, res, next) => {
  try {
    // Without a database, answer right away instead of waiting 10s for MongoDB and then failing
    if (mongoose.connection.readyState !== 1) {
      return res.json({ success: true, count: 0, bloodBanks: [] });
    }

    const { city } = req.query;
    let query = {};
    if (city) query.city = new RegExp(city, "i");

    const banks = await BloodBank.find(query);
    res.json({ success: true, count: banks.length, bloodBanks: banks });
  } catch (err) {
    next(err);
  }
};

exports.createBloodBank = async (req, res, next) => {
  try {
    const bank = await BloodBank.create(req.body);
    res.status(201).json({ success: true, bloodBank: bank });
  } catch (err) {
    next(err);
  }
};