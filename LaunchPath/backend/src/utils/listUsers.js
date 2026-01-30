/* Quick script to list users in the database for debugging/verification */

const connectDB = require("../config/db");
const mongoose = require("mongoose");
const User = require("../models/User");

async function listUsers() {
  const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/launchpath";
  await connectDB(mongoUri);
  const users = await User.find({}, "name email role").lean();
  console.log(`Found ${users.length} users:`);
  for (const u of users) {
    console.log(`- ${u.name} <${u.email}> [${u.role}]`);
  }
  await mongoose.disconnect();
}

listUsers().catch((err) => {
  console.error("listUsers failed:", err);
  process.exit(1);
});
