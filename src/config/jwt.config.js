'use strict';

const jwt = require('jsonwebtoken');
const { env } = require('./env.config');

const signAccessToken = (payload) => {
  return jwt.sign(payload, env.jwt.accessSecret, { expiresIn: env.jwt.accessExpires });
};

const signRefreshToken = (payload) => {
  return jwt.sign(payload, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpires });
};

const signEmailToken = (payload) => {
  return jwt.sign(payload, env.jwt.emailSecret, { expiresIn: env.jwt.emailExpires });
};

const signResetToken = (payload) => {
  return jwt.sign(payload, env.jwt.resetSecret, { expiresIn: env.jwt.resetExpires });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, env.jwt.accessSecret);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.jwt.refreshSecret);
};

const verifyEmailToken = (token) => {
  return jwt.verify(token, env.jwt.emailSecret);
};

const verifyResetToken = (token) => {
  return jwt.verify(token, env.jwt.resetSecret);
};

module.exports = {
  signAccessToken,
  signRefreshToken,
  signEmailToken,
  signResetToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyEmailToken,
  verifyResetToken,
};
