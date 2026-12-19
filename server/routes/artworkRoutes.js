const express = require("express");
const {
  createArtwork,
  getMyArtworks,
  updateArtwork,
  deleteArtwork,
} = require("../controllers/artworkController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Every route below needs: a valid login AND the "artist" role
router.use(protect, authorizeRoles("artist"));

router.route("/").get(getMyArtworks).post(createArtwork);
router.route("/:id").put(updateArtwork).delete(deleteArtwork);

module.exports = router;