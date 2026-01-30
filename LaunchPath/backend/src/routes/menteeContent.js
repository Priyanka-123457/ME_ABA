const express = require("express");
const auth = require("../middleware/auth");
const MenteeContent = require("../models/MenteeContent");
const User = require("../models/User");

const router = express.Router();

// Helper to fetch content for mentor (single doc) or founder (all docs)
router.get("/:menteeId", auth, async (req, res) => {
  try {
    const { menteeId } = req.params;
    const requesterId = req.user.id;
    const role = req.user.role;

    if (role === "mentor") {
      // Mentor must own the record
      const content = await MenteeContent.findOne({ mentor: requesterId, mentee: menteeId }).populate(
        "mentor",
        "name email"
      );
      if (!content) return res.status(404).json({ message: "Mentee content not found" });
      return res.json({ content });
    }

    if (role === "founder") {
      // Founders can request their own content (all mentors)
      if (requesterId !== menteeId) return res.status(403).json({ message: "Unauthorized" });
      const contents = await MenteeContent.find({ mentee: menteeId }).populate("mentor", "name email");
      return res.json({ contents });
    }

    return res.status(403).json({ message: "Unauthorized" });
  } catch (err) {
    console.error("[MenteeContent] GET error:", err.message);
    return res.status(500).json({ message: "Failed to fetch mentee content" });
  }
});

// Mentor adds a todo (creates doc if not exists)
router.post("/:menteeId/todos", auth, async (req, res) => {
  try {
    if (req.user.role !== "mentor") return res.status(403).json({ message: "Only mentors can add todos" });
    const mentorId = req.user.id;
    const { menteeId } = req.params;
    const { text, dueDate } = req.body;
    if (!text || !String(text).trim()) return res.status(400).json({ message: "Text is required" });

    const updated = await MenteeContent.findOneAndUpdate(
      { mentor: mentorId, mentee: menteeId },
      { $push: { todos: { text: String(text).trim(), dueDate: dueDate || null } } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ content: updated });
  } catch (err) {
    console.error("[MenteeContent] Add todo error:", err.message);
    return res.status(500).json({ message: "Failed to add todo" });
  }
});

// Toggle/update a todo (mentor owner or the mentee)
router.patch("/:menteeId/todos/:todoId", auth, async (req, res) => {
  try {
    const { menteeId, todoId } = req.params;
    const requesterId = req.user.id;
    const role = req.user.role;
    const { text, done, dueDate } = req.body;

    // Find the document that contains this todo
    const query = { "todos._id": todoId, mentee: menteeId };
    // If mentor, ensure they own the doc
    if (role === "mentor") query.mentor = requesterId;
    if (role === "founder") {
      if (requesterId !== menteeId) return res.status(403).json({ message: "Unauthorized" });
    }

    // Build update object using arrayFilters
    const updateOps = {};
    if (typeof done !== "undefined") updateOps["todos.$.done"] = !!done;
    if (typeof text !== "undefined") updateOps["todos.$.text"] = String(text).trim();
    if (typeof dueDate !== "undefined") updateOps["todos.$.dueDate"] = dueDate || null;

    if (Object.keys(updateOps).length === 0) return res.status(400).json({ message: "No updates provided" });

    const updated = await MenteeContent.findOneAndUpdate(query, { $set: updateOps }, { new: true });
    if (!updated) return res.status(404).json({ message: "Todo not found or unauthorized" });

    return res.json({ content: updated });
  } catch (err) {
    console.error("[MenteeContent] Update todo error:", err.message);
    return res.status(500).json({ message: "Failed to update todo" });
  }
});

// Delete a todo (mentor only)
router.delete("/:menteeId/todos/:todoId", auth, async (req, res) => {
  try {
    if (req.user.role !== "mentor") return res.status(403).json({ message: "Only mentors can delete todos" });
    const mentorId = req.user.id;
    const { menteeId, todoId } = req.params;

    const updated = await MenteeContent.findOneAndUpdate(
      { mentor: mentorId, mentee: menteeId },
      { $pull: { todos: { _id: todoId } } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Todo not found or unauthorized" });
    return res.json({ content: updated });
  } catch (err) {
    console.error("[MenteeContent] Delete todo error:", err.message);
    return res.status(500).json({ message: "Failed to delete todo" });
  }
});

// Add resource (mentor only)
router.post("/:menteeId/resources", auth, async (req, res) => {
  try {
    if (req.user.role !== "mentor") return res.status(403).json({ message: "Only mentors can add resources" });
    const mentorId = req.user.id;
    const { menteeId } = req.params;
    const { title, url, note } = req.body;
    if (!title || !String(title).trim()) return res.status(400).json({ message: "Title is required" });

    const updated = await MenteeContent.findOneAndUpdate(
      { mentor: mentorId, mentee: menteeId },
      { $push: { resources: { title: String(title).trim(), url: url || null, note: note || "" } } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ content: updated });
  } catch (err) {
    console.error("[MenteeContent] Add resource error:", err.message);
    return res.status(500).json({ message: "Failed to add resource" });
  }
});

// Delete resource (mentor only)
router.delete("/:menteeId/resources/:resourceId", auth, async (req, res) => {
  try {
    if (req.user.role !== "mentor") return res.status(403).json({ message: "Only mentors can delete resources" });
    const mentorId = req.user.id;
    const { menteeId, resourceId } = req.params;

    const updated = await MenteeContent.findOneAndUpdate(
      { mentor: mentorId, mentee: menteeId },
      { $pull: { resources: { _id: resourceId } } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Resource not found or unauthorized" });
    return res.json({ content: updated });
  } catch (err) {
    console.error("[MenteeContent] Delete resource error:", err.message);
    return res.status(500).json({ message: "Failed to delete resource" });
  }
});

module.exports = router;
