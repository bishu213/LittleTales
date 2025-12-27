// src/utils/tokens.js
const jwt = require('jsonwebtoken');

const createAccessToken = (user) => {
  return jwt.sign(
    { sub: user._id, email: user.email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '2h' }
  );
};

const createRefreshToken = (user) => {
  return jwt.sign(
    { sub: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || '7d' }
  );
};

module.exports = { createAccessToken, createRefreshToken };
