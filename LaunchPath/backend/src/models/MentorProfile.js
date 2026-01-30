const mongoose = require("mongoose");

const mentorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    expertise: { type: String, trim: true },
    location: { type: String, trim: true },
    preferredStage: { type: String, trim: true },
    summary: { type: String, trim: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("MentorProfile", mentorProfileSchema);


