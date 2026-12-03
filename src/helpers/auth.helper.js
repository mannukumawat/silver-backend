'use strict';

const bcrypt = require('bcryptjs');
const { signAccessToken, signRefreshToken } = require('../config/jwt.config');

const SALT_ROUNDS = 12;

const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

const comparePassword = async (plain, hashed) => {
  return bcrypt.compare(plain, hashed);
};

const generateTokenPair = (user) => {
  const payload = { id: user._id, role: user.role, email: user.email };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken({ id: user._id }),
  };
};

const generateOtp = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

module.exports = { hashPassword, comparePassword, generateTokenPair, generateOtp };
