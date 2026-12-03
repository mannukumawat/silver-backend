'use strict';

const rateLimit = require('express-rate-limit');
const { env } = require('../config/env.config');
const HTTP = require('../constants/httpStatus');
const MESSAGES = require('../constants/messages');

const makeHandler = (windowMs, max, message = MESSAGES.TOO_MANY_REQUESTS) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, statusCode: HTTP.TOO_MANY_REQUESTS, message },
    skip: (req) => process.env.NODE_ENV === 'test',
  });

const apiLimiter = makeHandler(
  env.rateLimit.windowMs,
  env.rateLimit.max
);

const authLimiter = makeHandler(
  15 * 60 * 1000,
  env.rateLimit.authMax,
  'Too many login attempts. Try again in 15 minutes.'
);

const uploadLimiter = makeHandler(
  60 * 60 * 1000,
  20,
  'Upload limit reached. Try again in an hour.'
);

module.exports = { apiLimiter, authLimiter, uploadLimiter };
