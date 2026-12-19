const Application = require("../models/Application");
const Artwork = require("../models/Artwork");
const ExhibitionSlot = require("../models/ExhibitionSlot");

// POST /api/applications  (artist applies to a slot)
const applyToSlot = async (req, res, next) => {
  try {
    const { slotId, artworkIds, message } = req.body;

    if (!slotId) {
      res.status(400);
      throw new Error("Slot is required");
    }

    if (!Array.isArray(artworkIds) || artworkIds.length === 0) {
      res.status(400);
      throw new Error("Select at least one artwork");
    }

    // Remove duplicate ids if the same artwork was sent twice
    const uniqueIds = [...new Set(artworkIds.map(String))];

    const slot = await ExhibitionSlot.findById(slotId);
    if (!slot) {
      res.status(404);
      throw new Error("Slot not found");
    }

    if (slot.endDate < new Date()) {
      res.status(400);
      throw new Error("This slot has already ended");
    }

    if (uniqueIds.length > slot.maxArtworks) {
      res.status(400);
      throw new Error(`This slot allows at most ${slot.maxArtworks} artworks`);
    }

    // DUPLICATE CHECK: has this artist already applied to this slot?
    const already = await Application.findOne({
      artist: req.user._id,
      slot: slot._id,
    });
    if (already) {
      res.status(409);
      throw new Error("You have already applied to this slot");
    }

    // OWNERSHIP CHECK: count how many of these artworks really belong to this artist
    const ownedCount = await Artwork.countDocuments({
      _id: { $in: uniqueIds },
      artist: req.user._id,
    });
    if (ownedCount !== uniqueIds.length) {
      res.status(400);
      throw new Error("You can only submit your own artworks");
    }

    // The artist comes from the token, and status starts as "pending"
    const application = await Application.create({
      artist: req.user._id,
      slot: slot._id,
      artworks: uniqueIds,
      message,
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/mine  (artist sees their own applications)
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ artist: req.user._id })
      .populate("slot", "title startDate endDate")
      .populate("artworks", "title imageUrl")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/slot/:slotId  (gallery sees applications for ITS slot)
const getSlotApplications = async (req, res, next) => {
  try {
    const slot = await ExhibitionSlot.findById(req.params.slotId);
    if (!slot) {
      res.status(404);
      throw new Error("Slot not found");
    }

    // Only the gallery that owns the slot may see its applications
    if (slot.gallery.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("This is not your slot");
    }

    const applications = await Application.find({ slot: slot._id })
      .populate("artist", "name email")
      .populate("artworks", "title medium price imageUrl")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/status  (gallery approves or rejects)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      res.status(400);
      throw new Error('Status must be "approved" or "rejected"');
    }

    const application = await Application.findById(req.params.id).populate(
      "slot"
    );
    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }

    // OWNERSHIP CHECK: only the gallery that owns the slot can decide
    if (application.slot.gallery.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only decide applications for your own slots");
    }

    // A decision can be made only once
    if (application.status !== "pending") {
      res.status(409);
      throw new Error(`This application is already ${application.status}`);
    }

    // CAPACITY CHECK: do not approve more artworks than the slot can hold
    if (status === "approved") {
      const approvedApps = await Application.find({
        slot: application.slot._id,
        status: "approved",
      });

      const spaceUsed = approvedApps.reduce(
        (total, app) => total + app.artworks.length,
        0
      );

      if (spaceUsed + application.artworks.length > application.slot.maxArtworks) {
        res.status(409);
        throw new Error(
          `Not enough space: ${spaceUsed} of ${application.slot.maxArtworks} spots are already approved`
        );
      }
    }

    application.status = status;
    await application.save();

    res.json(application);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToSlot,
  getMyApplications,
  getSlotApplications,
  updateApplicationStatus,
};