// src/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {

    const uri = process.env.MONGO_URI;

    if (!uri) {
      throw new Error('Missing MONGO_URI in .env');
    }

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Mongo connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
