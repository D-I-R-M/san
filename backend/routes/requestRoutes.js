const express = require("express");
const router = express.Router();
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
} = require("../controllers/requestController");

router.route("/").get(getRequests).post(createRequest);
router.route("/:id").get(getRequestById).put(updateRequestStatus);

module.exports = router;