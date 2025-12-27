const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const axios = require("axios");
const Child = require("../models/child");
require("dotenv").config(); // ensure .env is loaded
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Generate quiz from story
router.post("/generate", verifyToken, async (req, res) => {
  try {
    const { storyText } = req.body;
    if (!storyText) {
      return res.status(400).json({ message: "Story text is required" });
    }

    // --- Gemini API prompt ---
    const prompt = `
    Based on the following children's story, create a 5-question multiple choice quiz 
    that tests reading comprehension and vocabulary. 
    Each question should have 4 options and one correct answer. 
    Return ONLY valid JSON in this format:
    [
      {
        "question": "string",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": "A"
      }
    ]

    Story:
    ${storyText}
    `;

    // Make sure GEMINI_API_KEY is valid
    if (!GEMINI_API_KEY) {
      console.error("Missing GEMINI_API_KEY in .env");
      return res.status(500).json({ message: "Missing Gemini API key" });
    }

    // Use the correct Gemini model name (currently “gemini-1.5-flash” is public)
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      { contents: [{ parts: [{ text: prompt }] }] },
      { timeout: 15000 } // prevent infinite waiting
    );

    // Extract clean JSON safely
    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const quiz = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    if (quiz.length === 0) {
      console.warn("Gemini returned no valid quiz data:", text);
      return res.status(500).json({ message: "Could not generate quiz. Try again." });
    }

    res.json({ quiz });
  } catch (err) {
    console.error("Quiz generation error:", err.response?.data || err.message);
    res.status(500).json({ message: "Failed to generate quiz" });
  }
});

// Evaluate quiz and update learning progress
router.post("/submit", verifyToken, async (req, res) => {
  try {
    const { childId, correctCount, totalQuestions } = req.body;

    const child = await Child.findById(childId);
    if (!child) return res.status(404).json({ message: "Child not found" });

    const accuracy = correctCount / totalQuestions;

    // update child stats
    child.vocabularyWords += Math.floor(accuracy * 5);
    if (accuracy >= 0.6) child.moralsLearned += 1;

    await child.save();

    res.json({ message: "Quiz results saved", accuracy });
  } catch (err) {
    console.error("Quiz submit error:", err);
    res.status(500).json({ message: "Failed to record quiz results" });
  }
});

module.exports = router;
