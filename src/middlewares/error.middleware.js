'use strict';

const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');
const logger = require('../utils/logger');

const notFoundHandler = (req, res, next) => {
  next(new ApiError(HTTP.NOT_FOUND, `${MESSAGES.ROUTE_NOT_FOUND}: ${req.method} ${req.originalUrl}`));
};

const handleMongooseError = (err) => {
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
    return new ApiError(HTTP.UNPROCESSABLE_ENTITY, MESSAGES.VALIDATION_ERROR, EC.VALIDATION_001, errors);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field];
    return new ApiError(HTTP.CONFLICT, `${field} '${value}' already exists`, EC.VALIDATION_001);
  }

  if (err instanceof mongoose.Error.CastError) {
    return new ApiError(HTTP.BAD_REQUEST, `Invalid ${err.path}: ${err.value}`);
  }

  return null;
};

const handleJwtError = (err) => {
  if (err.name === 'JsonWebTokenError') {
    return new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_005);
  }
  if (err.name === 'TokenExpiredError') {
    return new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_EXPIRED, EC.AUTH_004);
  }
  return null;
};

const errorHandler = (err, req, res, next) => {
  let error = err;

  const mongoError = handleMongooseError(err);
  if (mongoError) error = mongoError;

  const jwtError = handleJwtError(err);
  if (jwtError) error = jwtError;

  if (!(error instanceof ApiError)) {
    logger.error('Unhandled error:', {
      message: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      body: req.body,
    });
    error = new ApiError(HTTP.INTERNAL_SERVER_ERROR, MESSAGES.INTERNAL_ERROR, EC.SERVER_001);
  } else {
    logger.warn('Operational error:', { message: error.message, statusCode: error.statusCode, url: req.originalUrl });
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
  };

  if (error.errorCode) response.errorCode = error.errorCode;
  if (error.errors && error.errors.length) response.errors = error.errors;
  if (process.env.NODE_ENV === 'development') response.stack = error.stack;

  return res.status(error.statusCode).json(response);
};

module.exports = { notFoundHandler, errorHandler };
