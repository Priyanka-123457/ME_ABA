const express = require("express");
const auth = require("../middleware/auth");
const Notification = require("../models/Notification");

const router = express.Router();

// GET /api/notifications - Get all notifications for user
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50);

    // Return unread count as well
    const unreadCount = await Notification.countDocuments({ user: userId, read: false });

    return res.json({ notifications, unreadCount });
  } catch (err) {
    console.error("[Notifications] Get error:", err.message);
    return res.status(500).json({ message: "Failed to fetch notifications" });
  }
});

// POST /api/notifications/mark-read - Mark notification(s) as read
router.post("/mark-read", auth, async (req, res) => {
  try {
    const { notificationIds } = req.body;
    const userId = req.user.id;

    // If notificationIds is an array, mark multiple
    if (Array.isArray(notificationIds) && notificationIds.length > 0) {
      await Notification.updateMany(
        { _id: { $in: notificationIds }, user: userId },
        { read: true }
      );
    } else if (typeof notificationIds === "string") {
      // Single notification
      await Notification.updateOne(
        { _id: notificationIds, user: userId },
        { read: true }
      );
    } else {
      return res.status(400).json({ message: "Invalid notification IDs" });
    }

    return res.json({ message: "Notifications marked as read" });
  } catch (err) {
    console.error("[Notifications] Mark read error:", err.message);
    return res.status(500).json({ message: "Failed to mark notifications" });
  }
});

module.exports = router;
