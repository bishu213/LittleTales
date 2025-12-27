const express = require("express");
const router = express.Router();
const Child = require("../models/child");
const Story = require("../models/story");
const verifyToken = require("../middleware/auth");

// Add new child (linked to logged-in parent)
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, age, readingLevel, interests } = req.body;

    const newChild = new Child({
      parentId: req.user.id,
      name,
      age,
      readingLevel,
      interests,
    });

    await newChild.save();
    res.status(201).json(newChild);
  } catch (error) {
    console.error("Error creating child:", error);
    res.status(500).json({ message: "Server error while creating child" });
  }
});

// Get all children for logged-in parent
router.get("/", verifyToken, async (req, res) => {
  try {
    const children = await Child.find({ parentId: req.user.id });
    res.json(children);
  } catch (error) {
    console.error("Error fetching children:", error);
    res.status(500).json({ message: "Server error while fetching children" });
  }
});

// Enhanced weekly report with learning stats
router.get("/:id/report", verifyToken, async (req, res) => {
  try {
    const child = await Child.findOne({
      _id: req.params.id,
      parentId: req.user.id,
    });

    if (!child) {
      return res.status(404).json({ message: "Child not found or unauthorized" });
    }

    // Calculate 7-day window
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Count stories linked to this child in the past week
    const storiesReadThisWeek = await Story.countDocuments({
      childId: child._id,
      createdAt: { $gte: weekAgo },
    });

    // Weekly goal based on reading level
    let weeklyGoal = 5;
    if (child.readingLevel === "beginner") weeklyGoal = 3;
    if (child.readingLevel === "intermediate") weeklyGoal = 5;
    if (child.readingLevel === "advanced") weeklyGoal = 7;

    // Calculate progress %
    const progressPercent = Math.min((storiesReadThisWeek / weeklyGoal) * 100, 100);

    // Learning metrics — can be stored in child model or inferred
    const vocabularyLearnedThisWeek = child.vocabularyWords || 0;
    const moralsLearnedThisWeek = child.moralsLearned || 0;

    const report = {
      childName: child.name,
      weekStart: weekAgo,
      weekEnd: new Date(),
      storiesReadThisWeek,
      weeklyGoal,
      progressPercent: progressPercent.toFixed(0),
      vocabularyLearnedThisWeek,
      moralsLearnedThisWeek,
    };

    res.json(report);
  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({ message: "Error generating weekly report" });
  }
});


module.exports = router
