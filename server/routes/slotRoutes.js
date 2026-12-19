const express = require("express");
const {
  createSlot,
  getAllSlots,
  getMySlots,
} = require("../controllers/slotController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Everyone logged in can see upcoming slots
router.get("/", protect, getAllSlots);

// Only galleries can create slots and see their own list
router.post("/", protect, authorizeRoles("gallery"), createSlot);
router.get("/mine", protect, authorizeRoles("gallery"), getMySlots);

module.exports = router;