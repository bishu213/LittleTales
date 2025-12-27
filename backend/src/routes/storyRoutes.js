const express = require("express");
const authenticateToken = require("../middleware/auth");
const Story = require("../models/story");
const router = express.Router();
const Child = require("../models/child");

// Save story
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { title, genre, age, character, setting, content, childId } = req.body;

    const story = new Story({
      userId: req.user.id,
      childId: childId || null,
      title,
      genre,
      age,
      character,
      setting,
      content,
    });

    await story.save();

    
    
    // // Update child's progress & learning data
    if (childId) {
      const child = await Child.findById(childId);
      if (child) {
        const uniqueWords = extractUniqueWords(content);
        const newWordsLearned = Math.min(uniqueWords.length, 10); // cap at 10 words per story
        const storyLength = content.split(/\s+/).length;
        const moralsLearned = storyLength > 150 ? 1 : Math.floor(Math.random() * 2);

        child.storiesRead += 1;
        child.vocabularyWords += newWordsLearned;
        child.moralsLearned += moralsLearned;
        child.lastReadStory = title;
        await child.save();
      }
    }



    res.status(201).json(story);
  } catch (err) {
    console.error("Story Save Error:", err);
    res
      .status(500)
      .json({ message: "Failed to save story", error: err.message });
  }
});




// Utility: Extract unique words for vocabulary learning
function extractUniqueWords(storyText) {
  const commonWords = new Set(["the", "is", "and", "a", "to", "in", "of", "it", "was", "for", "on"]);
  const words = storyText
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 3 && !commonWords.has(w));

  return [...new Set(words)]; // unique words
}



// Get user’s stories
router.get("/my", authenticateToken, async (req, res) => {
  try {
    const stories = await Story.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(stories);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch stories", error: err.message });
  }
});

// Delete a story
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    await Story.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: "Story deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete story", error: err.message });
  }
});

module.exports = router;
