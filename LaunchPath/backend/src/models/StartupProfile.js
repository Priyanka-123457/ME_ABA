const mongoose = require("mongoose");

const startupProfileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    sector: { type: String, trim: true },
    stage: { type: String, trim: true },
    founder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("StartupProfile", startupProfileSchema);


