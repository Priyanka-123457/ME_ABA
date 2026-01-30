const express = require("express");

// These are placeholder in-memory datasets for the API;
// the persistent datasets will live in backend/data/ and be used by seed.js.
const router = express.Router();

const mentors = [
  {
    name: "Anita Rao",
    expertise: "SaaS, B2B sales",
    location: "Bengaluru",
    stage: "Seed to Series A",
    summary: "Helps early teams build repeatable outbound and sales processes."
  }
];

const funding = [
  {
    name: "Seed Innovation Fund",
    type: "Equity",
    ticket: "₹25L - ₹1Cr",
    focus: "SaaS, DevTools, vertical software"
  }
];

const schemes = [
  {
    name: "Startup India Seed Fund Scheme",
    owner: "Government of India",
    support: "Seed funding, prototyping, product trials",
    focus: "Early-stage product development and market entry"
  }
];

const cofounders = [
  {
    name: "Arjun Patel",
    focus: "Technical cofounder",
    skills: "Backend engineering, architecture, devops",
    summary: "Looking to join an early-stage B2B product team."
  }
];

const events = [
  {
    title: "Founder Review Clinic",
    date: "2025-01-18",
    location: "Online",
    description: "Structured one-on-one sessions focused on pitch and metrics review."
  }
];

const resources = [
  {
    title: "Founder checklist",
    type: "Template",
    topic: "Company setup and hygiene"
  }
];

router.get("/mentors", (req, res) => res.json(mentors));
router.get("/funding", (req, res) => res.json(funding));
router.get("/schemes", (req, res) => res.json(schemes));
router.get("/cofounder", (req, res) => res.json(cofounders));
router.get("/events", (req, res) => res.json(events));
router.get("/resources", (req, res) => res.json(resources));

module.exports = router;


