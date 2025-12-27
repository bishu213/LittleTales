const mongoose = require("mongoose");

const childSchema = new mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    readingLevel: {
        type: String,
        enum: ["beginner", "intermediate", "advanced"],
        required: true
    },
    interests: [{
        type: String
    }],
    storiesRead: { type: Number, default: 0 },
    vocabularyWords: { type: Number, default: 0 },
    moralsLearned: { type: Number, default: 0 },
    lastReadStory: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Child", childSchema);
