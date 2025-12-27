// backend/models/story.js
const mongoose = require("mongoose");

const storySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Child", //link each story to a child for progress tracking
    default: null,
  },
  title: { type: String, required: true },
  genre: { type: String },
  language: { type: String },
  age: { type: String },
  character: { type: String },
  setting: { type: String },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Story", storySchema);
