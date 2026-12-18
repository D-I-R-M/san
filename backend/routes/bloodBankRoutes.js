const express = require("express");
const router = express.Router();
const { getBloodBanks, createBloodBank } = require("../controllers/bloodBankController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.route("/").get(getBloodBanks).post(protect, authorizeRoles("admin"), createBloodBank);

module.exports = router;