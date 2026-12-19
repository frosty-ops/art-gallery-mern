const Artwork = require("../models/Artwork");

// POST /api/artworks  (artist adds an artwork)
const createArtwork = async (req, res, next) => {
  try {
    const { title, medium, price, description, imageUrl } = req.body;

    // The artist comes from the token, never from the request body,
    // so nobody can add artworks in someone else's name
    const artwork = await Artwork.create({
      artist: req.user._id,
      title,
      medium,
      price,
      description,
      imageUrl,
    });

    res.status(201).json(artwork);
  } catch (error) {
    next(error);
  }
};

// GET /api/artworks  (artist sees only their own artworks)
const getMyArtworks = async (req, res, next) => {
  try {
    const artworks = await Artwork.find({ artist: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(artworks);
  } catch (error) {
    next(error);
  }
};

// PUT /api/artworks/:id  (artist edits their own artwork)
const updateArtwork = async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id);

    if (!artwork) {
      res.status(404);
      throw new Error("Artwork not found");
    }

    // Ownership check: is this artwork really theirs?
    if (artwork.artist.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only edit your own artworks");
    }

    // Only these fields can be changed
    const allowed = ["title", "medium", "price", "description", "imageUrl"];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        artwork[field] = req.body[field];
      }
    });

    const updated = await artwork.save(); // save() runs the schema validations
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/artworks/:id  (artist deletes their own artwork)
const deleteArtwork = async (req, res, next) => {
  try {
    const artwork = await Artwork.findById(req.params.id);

    if (!artwork) {
      res.status(404);
      throw new Error("Artwork not found");
    }

    if (artwork.artist.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only delete your own artworks");
    }

    await artwork.deleteOne();
    res.json({ message: "Artwork deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createArtwork,
  getMyArtworks,
  updateArtwork,
  deleteArtwork,
};