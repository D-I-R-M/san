const express = require("express");
const router = express.Router();
const { getInventory, updateStock } = require("../controllers/inventoryController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router
  .route("/")
  .get(getInventory)
  .post(protect, authorizeRoles("bloodbank", "blood_bank", "admin"), updateStock)
  .put(protect, authorizeRoles("bloodbank", "blood_bank", "admin"), updateStock);

router
  .route("/update")
  .post(protect, authorizeRoles("bloodbank", "blood_bank", "admin"), updateStock)
  .put(protect, authorizeRoles("bloodbank", "blood_bank", "admin"), updateStock);

module.exports = router;