const express = require("express");
const auth = require("../middleware/auth");
const MenteeResource = require("../models/MenteeResource");
const MenteeRelationship = require("../models/MenteeRelationship");

const router = express.Router();

// GET /api/resources/mentees - Mentor views list of mentees
router.get("/mentees", auth, async (req, res) => {
  try {
    const mentorId = req.user.id;

    // Get all active mentee relationships for this mentor
    const relationships = await MenteeRelationship.find({
      mentor: mentorId,
      status: "active"
    })
      .populate("mentee", "name email")
      .sort({ createdAt: -1 });

    return res.json({ mentees: relationships });
  } catch (err) {
    console.error("[Resources] Get mentees error:", err.message);
    return res.status(500).json({ message: "Failed to fetch mentees" });
  }
});

// GET /api/resources/mentee/:menteeId - Get resources for a specific mentee
router.get("/mentee/:menteeId", auth, async (req, res) => {
  try {
    const mentorId = req.user.id;
    const menteeId = req.params.menteeId;

    // Verify mentor-mentee relationship exists
    const relationship = await MenteeRelationship.findOne({
      mentor: mentorId,
      mentee: menteeId,
      status: "active"
    });

    if (!relationship) {
      return res.status(403).json({ message: "You don't have access to this mentee" });
    }

    // Get all resources for this mentee
    const resources = await MenteeResource.find({
      mentor: mentorId,
      mentee: menteeId
    }).sort({ createdAt: -1 });

    return res.json({ resources });
  } catch (err) {
    console.error("[Resources] Get mentee resources error:", err.message);
    return res.status(500).json({ message: "Failed to fetch resources" });
  }
});

// GET /api/resources/my-resources - Founder views resources assigned to them
router.get("/my-resources", auth, async (req, res) => {
  try {
    const menteeId = req.user.id;

    // Get all resources assigned to this mentee (founder)
    const resources = await MenteeResource.find({
      mentee: menteeId
    })
      .populate("mentor", "name email")
      .sort({ createdAt: -1 });

    return res.json({ resources });
  } catch (err) {
    console.error("[Resources] Get my resources error:", err.message);
    return res.status(500).json({ message: "Failed to fetch your resources" });
  }
});

// POST /api/resources - Mentor creates resource for a mentee
router.post("/", auth, async (req, res) => {
  try {
    const { menteeId, title, description, resourceType, url, content, dueDate } = req.body;
    const mentorId = req.user.id;

    if (!menteeId || !title) {
      return res.status(400).json({ message: "Mentee ID and title are required" });
    }

    // Verify mentor-mentee relationship exists
    const relationship = await MenteeRelationship.findOne({
      mentor: mentorId,
      mentee: menteeId,
      status: "active"
    });

    if (!relationship) {
      return res.status(403).json({ message: "You don't have a relationship with this mentee" });
    }

    // Create resource
    const resource = await MenteeResource.create({
      mentor: mentorId,
      mentee: menteeId,
      title,
      description: description || "",
      resourceType: resourceType || "note",
      url: url || null,
      content: content || "",
      dueDate: dueDate ? new Date(dueDate) : null
    });

    return res.status(201).json({
      message: "Resource created",
      resource
    });
  } catch (err) {
    console.error("[Resources] Create resource error:", err.message);
    return res.status(500).json({ message: "Failed to create resource" });
  }
});

// PUT /api/resources/:id - Update resource
router.put("/:id", auth, async (req, res) => {
  try {
    const resourceId = req.params.id;
    const mentorId = req.user.id;
    const { title, description, resourceType, url, content, isCompleted, dueDate } = req.body;

    // Verify mentor owns this resource
    const resource = await MenteeResource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    if (resource.mentor.toString() !== mentorId) {
      return res.status(403).json({ message: "You can't modify this resource" });
    }

    // Update fields
    if (title !== undefined) resource.title = title;
    if (description !== undefined) resource.description = description;
    if (resourceType !== undefined) resource.resourceType = resourceType;
    if (url !== undefined) resource.url = url;
    if (content !== undefined) resource.content = content;
    if (isCompleted !== undefined) resource.isCompleted = isCompleted;
    if (dueDate !== undefined) resource.dueDate = dueDate ? new Date(dueDate) : null;
    resource.updatedAt = new Date();

    await resource.save();

    return res.json({
      message: "Resource updated",
      resource
    });
  } catch (err) {
    console.error("[Resources] Update resource error:", err.message);
    return res.status(500).json({ message: "Failed to update resource" });
  }
});

// DELETE /api/resources/:id - Delete resource
router.delete("/:id", auth, async (req, res) => {
  try {
    const resourceId = req.params.id;
    const mentorId = req.user.id;

    // Verify mentor owns this resource
    const resource = await MenteeResource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    if (resource.mentor.toString() !== mentorId) {
      return res.status(403).json({ message: "You can't delete this resource" });
    }

    await MenteeResource.deleteOne({ _id: resourceId });

    return res.json({ message: "Resource deleted" });
  } catch (err) {
    console.error("[Resources] Delete resource error:", err.message);
    return res.status(500).json({ message: "Failed to delete resource" });
  }
});

module.exports = router;
