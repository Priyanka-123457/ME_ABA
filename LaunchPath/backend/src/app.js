const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const aiRoutes = require("./routes/ai");
const dataRoutes = require("./routes/data");
const mentorshipRoutes = require("./routes/mentorship");
const notificationRoutes = require("./routes/notifications");
const resourceRoutes = require("./routes/resources");
const menteeContentRoutes = require("./routes/menteeContent");

const app = express();

app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: false
  })
);

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/data", dataRoutes);
app.use("/api/mentorship", mentorshipRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/mentee-content", menteeContentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Not found" });
});

module.exports = app;


