const mongoose = require("mongoose");

// A schema describes what an ExhibitionSlot document looks like in MongoDB
const exhibitionSlotSchema = new mongoose.Schema(
  {
    // Which gallery created this slot (stores the User's id)
    gallery: {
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
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot be more than 500 characters"],
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
      validate: {
        // "this" is the slot being saved. The end must come after the start.
        validator: function (value) {
          return value > this.startDate;
        },
        message: "End date must be after the start date",
      },
    },
    // How many artworks this exhibition can show
    maxArtworks: {
      type: Number,
      required: [true, "Maximum number of artworks is required"],
      min: [1, "A slot must allow at least 1 artwork"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExhibitionSlot", exhibitionSlotSchema);