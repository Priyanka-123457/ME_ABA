const express = require("express");
const auth = require("../middleware/auth");
const MentorshipRequest = require("../models/MentorshipRequest");
const Notification = require("../models/Notification");
const User = require("../models/User");
const MenteeRelationship = require("../models/MenteeRelationship");
const MenteeContent = require("../models/MenteeContent");

const router = express.Router();

// POST /api/mentorship/request - Founder sends mentorship request
router.post("/request", auth, async (req, res) => {
  try {
    const { mentorId, mentorName, message } = req.body;
    const founderId = req.user.id;

    // Validate input: require either mentorId or mentorName
    if (!mentorId && !mentorName) {
      return res.status(400).json({ message: "Either mentorId or mentorName is required" });
    }

    let requestData = {
      from: founderId,
      message: message || ""
    };

    // If mentorId is provided, use it (standard flow)
    if (mentorId) {
      requestData.to = mentorId;
      
      // Check if founder already has a pending request to this mentor
      const existing = await MentorshipRequest.findOne({
        from: founderId,
        to: mentorId,
        status: "pending"
      });

      if (existing) {
        return res.status(409).json({ message: "You already have a pending request to this mentor" });
      }
    } else {
      // mentorName fallback: create request with to=null and store mentorName
      requestData.to = null;
      requestData.mentorName = mentorName;
      
      // Check if founder already has a pending request by name to this mentor
      const existing = await MentorshipRequest.findOne({
        from: founderId,
        mentorName: mentorName,
        status: "pending"
      });

      if (existing) {
        return res.status(409).json({ message: "You already have a pending request to this mentor" });
      }
      
      console.log(`[Mentorship] Creating name-only request from ${founderId} to mentor: ${mentorName}`);
    }

    // Create mentorship request
    const request = await MentorshipRequest.create(requestData);

    return res.status(201).json({
      message: "Request sent",
      request: {
        id: request._id,
        from: request.from,
        to: request.to,
        mentorName: request.mentorName,
        status: request.status,
        createdAt: request.createdAt
      }
    });
  } catch (err) {
    console.error("[Mentorship] Request creation error:", err.message);
    return res.status(500).json({ message: "Failed to send request" });
  }
});

// GET /api/mentorship/requests - Mentor views incoming or Founder views outgoing
router.get("/requests", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const userName = req.user.name;

    let requests;

    if (userRole === "mentor") {
      // Mentors see incoming requests:
      // (a) requests where to === userId (normal case)
      // (b) requests where to === null and mentorName matches (name-only case)
      requests = await MentorshipRequest.find({
        $or: [
          { to: userId },
          { to: null, mentorName: { $regex: `^${userName}$`, $options: "i" } }
        ]
      })
        .populate("from", "name email")
        .sort({ createdAt: -1 });
    } else if (userRole === "founder") {
      // Founders see outgoing requests
      requests = await MentorshipRequest.find({ from: userId })
        .populate("to", "name email")
        .sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ message: "Unauthorized" });
    }

    return res.json({ requests });
  } catch (err) {
    console.error("[Mentorship] Get requests error:", err.message);
    return res.status(500).json({ message: "Failed to fetch requests" });
  }
});

// GET /api/mentorship/requests/:id - Get request details
router.get("/requests/:id", auth, async (req, res) => {
  try {
    const request = await MentorshipRequest.findById(req.params.id)
      .populate("from", "name email")
      .populate("to", "name email");

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Check authorization
    if (request.from._id.toString() !== req.user.id && request.to._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    return res.json({ request });
  } catch (err) {
    console.error("[Mentorship] Get request error:", err.message);
    return res.status(500).json({ message: "Failed to fetch request" });
  }
});

// POST /api/mentorship/requests/:id/respond - Mentor accepts or rejects
router.post("/requests/:id/respond", auth, async (req, res) => {
  try {
    const { action } = req.body;
    const mentorId = req.user.id;
  const mentorName = req.user.name;

    // Validate action
    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({ message: "Action must be 'accept' or 'reject'" });
    }

    // Check mentor role
    if (req.user.role !== "mentor") {
      return res.status(403).json({ message: "Only mentors can respond to requests" });
    }

    // Find request
    const request = await MentorshipRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Check authorization:
    // (1) If request.to is set, mentor must be the recipient
    // (2) If request.to is null, mentorName must match (case-insensitive)
    const isAuthorized = request.to?.toString() === mentorId ||
      (request.to === null && request.mentorName?.toLowerCase() === mentorName?.toLowerCase());
    
    if (!isAuthorized) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Update request status
    const newStatus = action === "accept" ? "accepted" : "rejected";
    request.status = newStatus;
    request.respondedAt = new Date();
    
        // If mentor accepts a name-only request (to === null), set to = mentorId
        if (action === "accept" && request.to === null) {
          request.to = mentorId;
          console.log(`[Mentorship] Accepted name-only request, set to: ${mentorId}`);
        }
    
    await request.save();

    // If mentor accepted, create mentee relationship
    if (action === "accept") {
      // Upsert the mentee relationship to ensure unique mentor-mentee pair
      const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
      const relationshipUpdate = {
        mentor: mentorId,
        mentee: request.from,
        requestId: request._id,
        status: "active"
      };
      await MenteeRelationship.findOneAndUpdate(
        { mentor: mentorId, mentee: request.from },
        relationshipUpdate,
        opts
      );
      console.log(`[Mentorship] Created mentee relationship: mentor=${mentorId}, mentee=${request.from}`);

      // Ensure MenteeContent exists for this mentor-mentee pair (empty todos/resources)
      try {
        await MenteeContent.findOneAndUpdate(
          { mentor: mentorId, mentee: request.from },
          { $setOnInsert: { mentor: mentorId, mentee: request.from, todos: [], resources: [] } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        console.log(`[Mentorship] Ensured MenteeContent for mentor=${mentorId}, mentee=${request.from}`);
      } catch (e) {
        console.error("[Mentorship] Could not ensure MenteeContent:", e.message);
      }
    }

    // Create notification for founder
    const mentor = await User.findById(mentorId);
    const foundationMentorName = mentor?.name || "A mentor";
    const notificationText = action === "accept"
      ? `${foundationMentorName} accepted your mentorship request`
      : `${foundationMentorName} declined your mentorship request`;

    await Notification.create({
      user: request.from,
      type: action === "accept" ? "mentorship_accepted" : "mentorship_rejected",
      text: notificationText,
      data: { requestId: request._id, mentorId: mentorId }
    });

    return res.json({
      message: `Request ${newStatus}`,
      request: {
        id: request._id,
        status: request.status,
        respondedAt: request.respondedAt
      }
    });
  } catch (err) {
    console.error("[Mentorship] Respond error:", err.message);
    return res.status(500).json({ message: "Failed to respond to request" });
  }
});

module.exports = router;
