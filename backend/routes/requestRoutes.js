const express = require("express");
const router = express.Router();
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
  getMyAlerts,
  respondToRequest,
} = require("../controllers/requestController");

const { protect } = require("../middleware/authMiddleware");

router.route("/").get(getRequests).post(createRequest);
// Must be registered before "/:id" so "alerts" is not read as a request id
router.get("/alerts/mine", protect, getMyAlerts);
router.post("/:id/respond", protect, respondToRequest);
router.route("/:id").get(getRequestById).put(updateRequestStatus);

module.exports = router;