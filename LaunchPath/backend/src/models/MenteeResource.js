const mongoose = require("mongoose");

const menteeResourceSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    resourceType: {
      type: String,
      enum: ["link", "document", "todo", "note"],
      default: "note"
    },
    url: {
      type: String,
      default: null
    },
    content: {
      type: String,
      default: ""
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    dueDate: {
      type: Date,
      default: null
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

module.exports = mongoose.model("MenteeResource", menteeResourceSchema);
