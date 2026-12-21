const express = require("express");
const router = express.Router();
const { checkEligibility, parseRequest, getInsights } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { createRateLimiter } = require("../middleware/rateLimit");

// AI calls cost money: limit each visitor to 10 a minute across these routes
const aiLimit = createRateLimiter({ windowMs: 60 * 1000, max: 10 });

router.post("/eligibility", aiLimit, checkEligibility);
router.post("/parse-request", aiLimit, parseRequest);
router.get("/insights", protect, authorizeRoles("admin"), aiLimit, getInsights);

module.exports = router;
