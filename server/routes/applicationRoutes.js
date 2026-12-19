const express = require("express");
const {
  applyToSlot,
  getMyApplications,
  getSlotApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Artist routes
router.post("/", protect, authorizeRoles("artist"), applyToSlot);
router.get("/mine", protect, authorizeRoles("artist"), getMyApplications);

// Gallery routes
router.get(
  "/slot/:slotId",
  protect,
  authorizeRoles("gallery"),
  getSlotApplications
);
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("gallery"),
  updateApplicationStatus
);

module.exports = router;