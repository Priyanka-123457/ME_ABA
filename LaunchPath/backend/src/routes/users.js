const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(user);
  } catch (err) {
    console.error("[Users] Me error:", err.message);
    return res.status(500).json({ message: "Failed to load user profile" });
  }
});

// GET /api/users/mentors - List all mentors (public endpoint)
router.get("/mentors", async (req, res) => {
  try {
    const mentors = await User.find({ role: "mentor" }).select("_id name email expertise location summary stage");
    return res.json({ mentors });
  } catch (err) {
    console.error("[Users] Get mentors error:", err.message);
    return res.status(500).json({ message: "Failed to fetch mentors" });
  }
});

// GET /api/users/mentor/:name - Get mentor by name (public endpoint)
router.get("/mentor/:name", async (req, res) => {
  try {
    const mentor = await User.findOne({
      role: "mentor",
      name: new RegExp(`^${req.params.name}$`, "i")
    }).select("_id name email");
    
    if (!mentor) {
      return res.status(404).json({ message: "Mentor not found" });
    }
    
    return res.json({ mentor });
  } catch (err) {
    console.error("[Users] Get mentor error:", err.message);
    return res.status(500).json({ message: "Failed to fetch mentor" });
  }
});

module.exports = router;


