const mongoose = require("mongoose");

// A schema describes what an Artwork document looks like in MongoDB
const artworkSchema = new mongoose.Schema(
  {
    // Which artist owns this artwork (stores the User's id)
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot be more than 100 characters"],
    },
    medium: {
      type: String,
      required: [true, "Medium is required (e.g. oil, watercolor)"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot be more than 500 characters"],
    },
    // A link to the picture (we use a URL instead of file upload)
    imageUrl: {
      type: String,
      required: [true, "Image link is required"],
      trim: true,
      match: [/^https?:\/\/.+/, "Image link must start with http:// or https://"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Artwork", artworkSchema);