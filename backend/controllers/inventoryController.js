const mongoose = require("mongoose");
const BloodInventory = require("../models/BloodInventory");
const BloodBank = require("../models/BloodBank");

let inMemoryInventory = [
  { _id: "inv-1", bloodGroup: "A+", availableUnits: 22, reservedUnits: 4, updatedAt: new Date() },
  { _id: "inv-2", bloodGroup: "A-", availableUnits: 8, reservedUnits: 1, updatedAt: new Date() },
  { _id: "inv-3", bloodGroup: "B+", availableUnits: 31, reservedUnits: 5, updatedAt: new Date() },
  { _id: "inv-4", bloodGroup: "B-", availableUnits: 3, reservedUnits: 2, updatedAt: new Date() },
  { _id: "inv-5", bloodGroup: "AB+", availableUnits: 16, reservedUnits: 2, updatedAt: new Date() },
  { _id: "inv-6", bloodGroup: "AB-", availableUnits: 2, reservedUnits: 1, updatedAt: new Date() },
  { _id: "inv-7", bloodGroup: "O+", availableUnits: 28, reservedUnits: 6, updatedAt: new Date() },
  { _id: "inv-8", bloodGroup: "O-", availableUnits: 5, reservedUnits: 3, updatedAt: new Date() },
];

const DEFAULT_GROUPS = [
  { bloodGroup: "A+", availableUnits: 22, reservedUnits: 4 },
  { bloodGroup: "A-", availableUnits: 8, reservedUnits: 1 },
  { bloodGroup: "B+", availableUnits: 31, reservedUnits: 5 },
  { bloodGroup: "B-", availableUnits: 3, reservedUnits: 2 },
  { bloodGroup: "AB+", availableUnits: 16, reservedUnits: 2 },
  { bloodGroup: "AB-", availableUnits: 2, reservedUnits: 1 },
  { bloodGroup: "O+", availableUnits: 28, reservedUnits: 6 },
  { bloodGroup: "O-", availableUnits: 5, reservedUnits: 3 },
];

// Helper to get or create a default blood bank reference
const getDefaultBloodBankId = async () => {
  let bank = await BloodBank.findOne();
  if (!bank) {
    bank = await BloodBank.create({
      name: "Nashik Red Cross Blood Centre",
      city: "Nashik",
      area: "Old Agra Road, Near Collector Office",
      phone: "0253-2578901",
      operatingHours: "24 Hours / 7 Days",
      license: "SBTC/MH/NSK/042",
      location: { lat: 19.9975, lng: 73.7898 },
    });
  }
  return bank._id;
};

// GET /api/inventory
exports.getInventory = async (req, res, next) => {
  try {
    const { bloodBankId } = req.query;

    if (mongoose.connection.readyState === 1) {
      let query = {};
      if (bloodBankId) query.bloodBankId = bloodBankId;

      let inventory = await BloodInventory.find(query).populate("bloodBankId", "name city phone");

      // If database is currently empty, initialize standard groups
      if (inventory.length === 0) {
        const defaultBankId = await getDefaultBloodBankId();
        for (const item of DEFAULT_GROUPS) {
          await BloodInventory.create({
            bloodBankId: defaultBankId,
            bloodGroup: item.bloodGroup,
            availableUnits: item.availableUnits,
            reservedUnits: item.reservedUnits,
          });
        }
        inventory = await BloodInventory.find().populate("bloodBankId", "name city phone");
      }

      return res.json({ success: true, count: inventory.length, inventory });
    } else {
      return res.json({ success: true, count: inMemoryInventory.length, inventory: inMemoryInventory });
    }
  } catch (err) {
    next(err);
  }
};

// POST /api/inventory/update or PUT /api/inventory
exports.updateStock = async (req, res, next) => {
  try {
    let { bloodBankId, bloodGroup, availableUnits, reservedUnits, deltaUnits, change, actionType } = req.body;

    if (!bloodGroup) {
      return res.status(400).json({ success: false, message: "Blood group is required" });
    }

    if (mongoose.connection.readyState === 1) {
      let bankId = bloodBankId;
      if (!bankId || typeof bankId !== "string" || bankId.startsWith("demo-")) {
        bankId = await getDefaultBloodBankId();
      }

      let item = await BloodInventory.findOne({ bloodGroup });
      if (!item && bankId) {
        item = await BloodInventory.findOne({ bloodBankId: bankId, bloodGroup });
      }

      if (item) {
        if (deltaUnits !== undefined && actionType) {
          const delta = parseInt(deltaUnits, 10) || 0;
          if (actionType === "add") {
            item.availableUnits += delta;
          } else if (actionType === "deduct") {
            item.availableUnits = Math.max(0, item.availableUnits - delta);
          }
        } else if (change !== undefined) {
          item.availableUnits = Math.max(0, item.availableUnits + parseInt(change, 10));
        } else {
          if (availableUnits !== undefined) item.availableUnits = parseInt(availableUnits, 10);
          if (reservedUnits !== undefined) item.reservedUnits = parseInt(reservedUnits, 10);
        }
        await item.save();
      } else {
        const defaultBankId = bankId || (await getDefaultBloodBankId());
        let initAvail = availableUnits !== undefined ? parseInt(availableUnits, 10) : 0;
        if (deltaUnits && actionType === "add") initAvail = parseInt(deltaUnits, 10);
        if (change) initAvail = Math.max(0, parseInt(change, 10));

        item = await BloodInventory.create({
          bloodBankId: defaultBankId,
          bloodGroup,
          availableUnits: initAvail,
          reservedUnits: reservedUnits !== undefined ? parseInt(reservedUnits, 10) : 0,
        });
      }

      return res.json({ success: true, inventory: item, item });
    } else {
      let item = inMemoryInventory.find((i) => i.bloodGroup === bloodGroup);
      if (!item) {
        item = {
          _id: "inv-" + Date.now(),
          bloodGroup,
          availableUnits: 0,
          reservedUnits: 0,
          updatedAt: new Date(),
        };
        inMemoryInventory.push(item);
      }

      if (deltaUnits !== undefined && actionType) {
        const delta = parseInt(deltaUnits, 10) || 0;
        if (actionType === "add") {
          item.availableUnits += delta;
        } else if (actionType === "deduct") {
          item.availableUnits = Math.max(0, item.availableUnits - delta);
        }
      } else if (change !== undefined) {
        item.availableUnits = Math.max(0, item.availableUnits + parseInt(change, 10));
      } else {
        if (availableUnits !== undefined) item.availableUnits = parseInt(availableUnits, 10);
        if (reservedUnits !== undefined) item.reservedUnits = parseInt(reservedUnits, 10);
      }
      item.updatedAt = new Date();

      return res.json({ success: true, inventory: item, item });
    }
  } catch (err) {
    next(err);
  }
};
// Stock per blood group, for the AI insights report (works with or without MongoDB)
exports.getInventorySnapshot = async () => {
  const rows = mongoose.connection.readyState === 1 ? await BloodInventory.find() : inMemoryInventory;
  const byGroup = {};
  for (const r of rows) {
    const g = (byGroup[r.bloodGroup] = byGroup[r.bloodGroup] || { bloodGroup: r.bloodGroup, availableUnits: 0, reservedUnits: 0 });
    g.availableUnits += r.availableUnits || 0;
    g.reservedUnits += r.reservedUnits || 0;
  }
  return Object.values(byGroup);
};
