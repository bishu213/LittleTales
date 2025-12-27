require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const authMiddleware = require('./middleware/auth');
const storyRoutes = require("./routes/storyRoutes");
const childRoutes = require("./routes/childRoutes");
const quizRoutes = require("./routes/quizRoutes")

const app = express();
const PORT = process.env.PORT || 4000;

// middlewares
app.use(cors({
  origin: ['http://127.0.0.1:5504', 'http://localhost:5504', 'http://127.0.0.1:5500', 'http://localhost:5500', 'http://localhost:3000'], // exact origins allowed
  credentials: true, // allow cookies
}));

app.use(express.json());
app.use(cookieParser());

// connect DB
connectDB();

// routes
app.use('/api/auth', authRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/children", childRoutes);
app.use("/api/quiz", quizRoutes);

app.get('/api/profile', authMiddleware, (req, res) => {
  res.json({ message: 'Protected', user: req.user });
});
app.get('/', (req, res) => res.send('Auth server running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



const fetch = require('node-fetch');

// Gemini story generation route
app.post('/api/generate-story', async (req, res) => {
  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    const MODEL_NAME = "gemini-2.5-flash";
    // const MODEL_NAME = "gemini-2.0-flash";


    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Missing GEMINI_API_KEY in server environment.' });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: req.body.prompt || 'Write a creative story.' }
              ]
            }
          ]
        }),
      }
    );

    const data = await response.json();

    const story =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!story) {
      return res.status(500).json({
        message: "Story missing from Gemini response",
      });
    }

    res.json({ story });


  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(500).json({ error: err.message });
  }
});

