const express = require("express");

const router = express.Router();

router.post("/ask", async (req, res) => {
  const { prompt } = req.body || {};

  // Placeholder AI behaviour: echo the prompt with a structured message.
  const safePrompt = typeof prompt === "string" ? prompt : "";

  return res.json({
    prompt: safePrompt,
    answer:
      safePrompt.trim().length > 0
        ? `This is a placeholder AI response for the given prompt. In production, connect this endpoint to your AI provider.\n\nPrompt:\n${safePrompt}`
        : "This is a placeholder AI endpoint. Provide a prompt to see a structured echo response."
  });
});

module.exports = router;


