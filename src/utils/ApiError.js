'use strict';

class ApiError extends Error {
  constructor(statusCode, message, errorCode = null, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.errors = errors;
    this.isOperational = true;
    this.success = false;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  static badRequest(message, errorCode = null, errors = []) {
    return new ApiError(400, message, errorCode, errors);
  }

  static unauthorized(message = 'Unauthorized', errorCode = null) {
    return new ApiError(401, message, errorCode);
  }

  static forbidden(message = 'Forbidden', errorCode = null) {
    return new ApiError(403, message, errorCode);
  }

  static notFound(message = 'Not found', errorCode = null) {
    return new ApiError(404, message, errorCode);
  }

  static conflict(message, errorCode = null) {
    return new ApiError(409, message, errorCode);
  }

  static unprocessable(message, errorCode = null, errors = []) {
    return new ApiError(422, message, errorCode, errors);
  }

  static tooManyRequests(message = 'Too many requests') {
    return new ApiError(429, message);
  }

  static internal(message = 'Internal server error', errorCode = null) {
    const err = new ApiError(500, message, errorCode);
    err.isOperational = false;
    return err;
  }
}

module.exports = ApiError;
