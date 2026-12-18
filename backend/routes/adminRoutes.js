const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllDonors,
  toggleDonorVerification,
  getAllBloodBanks,
  toggleBloodBankVerification,
  getAllRequests,
  getSystemReports,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.get("/stats", getDashboardStats);
router.get("/users", protect, authorizeRoles("admin"), getAllUsers);
router.put("/users/:id/status", protect, authorizeRoles("admin"), toggleUserStatus);
router.get("/donors", protect, authorizeRoles("admin"), getAllDonors);
router.put("/donors/:id/verify", protect, authorizeRoles("admin"), toggleDonorVerification);
router.get("/blood-banks", protect, authorizeRoles("admin"), getAllBloodBanks);
router.put("/blood-banks/:id/verify", protect, authorizeRoles("admin"), toggleBloodBankVerification);
router.get("/requests", protect, authorizeRoles("admin"), getAllRequests);
router.get("/reports", protect, authorizeRoles("admin"), getSystemReports);

module.exports = router;