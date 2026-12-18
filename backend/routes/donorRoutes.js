const express = require("express");
const router = express.Router();
const {
  getDonors,
  toggleAvailability,
  getDonorProfile,
  updateDonorProfile,
} = require("../controllers/donorController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", getDonors);
router.put("/availability", protect, toggleAvailability);
router.get("/profile", protect, getDonorProfile);
router.put("/profile", protect, updateDonorProfile);

module.exports = router;