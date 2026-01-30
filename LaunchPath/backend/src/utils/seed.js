/* eslint-disable no-console */

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

// Simple CSV parser for well-formed, comma-separated files without nested commas.
function parseCsv(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return [];

  const headers = lines[0].split(",").map((h) => h.replace(/^"|"$/g, "").trim());

  return lines.slice(1).map((line) => {
    const cols = line
      .split(",")
      .map((c) => c.replace(/^"|"$/g, "").trim());
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] || "";
    });
    return obj;
  });
}

async function loadJson(fileName) {
  const filePath = path.join(__dirname, "..", "..", "data", fileName);
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw);
}

async function loadCsv(fileName) {
  const filePath = path.join(__dirname, "..", "..", "data", fileName);
  return parseCsv(filePath);
}

async function seed() {
  const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/launchpath";

  console.log("[Seed] Connecting to database...");
  await connectDB(mongoUri);

  const db = mongoose.connection;

  console.log("[Seed] Clearing existing seeded collections...");
  // Collections are created lazily; ignore if they don't exist.
  const collectionsToClear = [
    "mentors",
    "funding",
    "schemes",
    "cofounders",
    "events",
    "resources"
  ];

  const existingCollections = (await db.db.listCollections().toArray()).map(
    (c) => c.name
  );

  for (const name of collectionsToClear) {
    if (existingCollections.includes(name)) {
      await db.collection(name).deleteMany({});
      console.log(`[Seed] Cleared collection: ${name}`);
    }
  }

  // Clear existing users (optional)
  await User.deleteMany({});
  console.log("[Seed] Cleared users collection");

  // Create or overwrite mentor users (force credentials to known values)
  console.log("[Seed] Upserting mentor users with provided credentials...");
  const mentors = [
    {
      name: "Anita Rao",
      email: "Anita@gmail.com",
      password: "Anita@123",
      role: "mentor"
    },
    {
      name: "Rahul Mehta",
      email: "Rahul@gmail.com",
      password: "Rahul@123",
      role: "mentor"
    },
    {
      name: "Priya Sharma",
      email: "Sharma@gmail.com",
      password: "Sharma@123",
      role: "mentor"
    }
  ];

  for (const mentorData of mentors) {
    // Normalize email to lowercase to avoid case-sensitivity issues
    const normalizedEmail = String(mentorData.email).toLowerCase();
    const hashed = await bcrypt.hash(mentorData.password, 10);

    const update = {
      name: mentorData.name,
      email: normalizedEmail,
      password: hashed,
      role: mentorData.role
    };

    // Upsert the user so running seed repeatedly will reset credentials
    const opts = { upsert: true, new: true, setDefaultsOnInsert: true };
    const user = await User.findOneAndUpdate({ email: normalizedEmail }, update, opts);
    console.log(`[Seed] Upserted mentor: ${mentorData.name} <${normalizedEmail}>`);
  }

  console.log("[Seed] Loading datasets from backend/data/ ...");

  const mentorsJson = await loadJson("mentors.json");
  const mentorsCsv = await loadCsv("mentors.csv");

  const fundingJson = await loadJson("funding.json");
  const fundingCsv = await loadCsv("funding.csv");

  const schemesJson = await loadJson("schemes.json");
  const schemesCsv = await loadCsv("schemes.csv");

  const cofoundersJson = await loadJson("cofounders.json");
  const cofoundersCsv = await loadCsv("cofounders.csv");

  const eventsJson = await loadJson("events.json");
  const eventsCsv = await loadCsv("events.csv");

  const resourcesJson = await loadJson("resources.json");
  const resourcesCsv = await loadCsv("resources.csv");

  console.log("[Seed] Inserting mentors...");
  await db.collection("mentors").insertMany([
    ...mentorsJson,
    ...mentorsCsv
  ]);

  console.log("[Seed] Inserting funding...");
  await db.collection("funding").insertMany([
    ...fundingJson,
    ...fundingCsv
  ]);

  console.log("[Seed] Inserting schemes...");
  await db.collection("schemes").insertMany([
    ...schemesJson,
    ...schemesCsv
  ]);

  console.log("[Seed] Inserting cofounders...");
  await db.collection("cofounders").insertMany([
    ...cofoundersJson,
    ...cofoundersCsv
  ]);

  console.log("[Seed] Inserting events...");
  await db.collection("events").insertMany([
    ...eventsJson,
    ...eventsCsv
  ]);

  console.log("[Seed] Inserting resources...");
  await db.collection("resources").insertMany([
    ...resourcesJson,
    ...resourcesCsv
  ]);

  console.log("[Seed] Completed successfully.");
  await mongoose.disconnect();
}

seed()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("[Seed] Failed:", err);
    process.exit(1);
  });


