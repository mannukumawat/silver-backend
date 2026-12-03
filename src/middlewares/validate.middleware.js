'use strict';

const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');

const JOI_OPTIONS = {
  abortEarly: false,
  allowUnknown: false,
  stripUnknown: true,
};

const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], JOI_OPTIONS);

  if (error) {
    const errors = error.details.map(d => ({
      field: d.context?.key || d.path.join('.'),
      message: d.message.replace(/['"]/g, ''),
    }));
    return next(new ApiError(HTTP.BAD_REQUEST, MESSAGES.VALIDATION_ERROR, EC.VALIDATION_001, errors));
  }

  req[source] = value;
  next();
};

const validateBody = (schema) => validate(schema, 'body');
const validateQuery = (schema) => validate(schema, 'query');
const validateParams = (schema) => validate(schema, 'params');

module.exports = { validate, validateBody, validateQuery, validateParams };
