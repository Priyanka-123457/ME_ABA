const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    done: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    dueDate: { type: Date, default: null }
  },
  { _id: true }
);

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, default: null },
    note: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const menteeContentSchema = new mongoose.Schema(
  {
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    mentee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    todos: { type: [todoSchema], default: [] },
    resources: { type: [resourceSchema], default: [] }
  },
  { timestamps: true }
);

// unique mentor-mentee pair
menteeContentSchema.index({ mentor: 1, mentee: 1 }, { unique: true });

module.exports = mongoose.model("MenteeContent", menteeContentSchema);
