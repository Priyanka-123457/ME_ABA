const mongoose = require("mongoose");

const menteeRelationshipSchema = new mongoose.Schema(
  {
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    mentee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MentorshipRequest",
      default: null
    },
    status: {
      type: String,
      enum: ["active", "paused", "ended"],
      default: "active"
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Ensure unique mentor-mentee pair
menteeRelationshipSchema.index({ mentor: 1, mentee: 1 }, { unique: true });

module.exports = mongoose.model("MenteeRelationship", menteeRelationshipSchema);
