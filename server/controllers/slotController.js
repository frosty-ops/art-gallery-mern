const ExhibitionSlot = require("../models/ExhibitionSlot");

// POST /api/slots  (gallery creates a slot)
const createSlot = async (req, res, next) => {
  try {
    const { title, description, startDate, endDate, maxArtworks } = req.body;

    // Turn the date text into real dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) {
      res.status(400);
      throw new Error("Please enter valid start and end dates");
    }

    if (end <= start) {
      res.status(400);
      throw new Error("End date must be after the start date");
    }

    // A slot cannot start in the past (today is allowed)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      res.status(400);
      throw new Error("Start date cannot be in the past");
    }

    // OVERLAP CHECK: does this gallery already have a slot in these dates?
    // Two date ranges overlap when: newStart < oldEnd AND newEnd > oldStart
    const overlapping = await ExhibitionSlot.findOne({
      gallery: req.user._id,
      startDate: { $lt: end },
      endDate: { $gt: start },
    });

    if (overlapping) {
      res.status(409);
      throw new Error(
        `These dates overlap with your slot "${overlapping.title}"`
      );
    }

    // The gallery comes from the token, never from the request body
    const slot = await ExhibitionSlot.create({
      gallery: req.user._id,
      title,
      description,
      startDate: start,
      endDate: end,
      maxArtworks,
    });

    res.status(201).json(slot);
  } catch (error) {
    next(error);
  }
};

// GET /api/slots  (any logged-in user sees upcoming slots)
const getAllSlots = async (req, res, next) => {
  try {
    const slots = await ExhibitionSlot.find({ endDate: { $gte: new Date() } })
      .populate("gallery", "name") // replace the gallery id with its name
      .sort({ startDate: 1 }); // earliest first

    res.json(slots);
  } catch (error) {
    next(error);
  }
};

// GET /api/slots/mine  (gallery sees only its own slots)
const getMySlots = async (req, res, next) => {
  try {
    const slots = await ExhibitionSlot.find({ gallery: req.user._id }).sort({
      startDate: 1,
    });
    res.json(slots);
  } catch (error) {
    next(error);
  }
};

module.exports = { createSlot, getAllSlots, getMySlots };