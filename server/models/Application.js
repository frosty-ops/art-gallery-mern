const mongoose = require("mongoose");

// A schema describes what an Application document looks like in MongoDB
const applicationSchema = new mongoose.Schema(
  {
    // The artist who is applying (stores the User's id)
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // The exhibition slot they are applying to
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExhibitionSlot",
      required: true,
    },
    // The artworks the artist wants to show (a list of Artwork ids)
    artworks: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Artwork" }],
      validate: {
        validator: function (list) {
          return list.length > 0;
        },
        message: "Select at least one artwork",
      },
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, "Message cannot be more than 500 characters"],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending", // every new application starts as pending
    },
  },
  { timestamps: true }
);

// One artist can apply to the same slot only once.
// MongoDB itself refuses a second application with the same artist + slot.
applicationSchema.index({ artist: 1, slot: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);