'use strict';

const HTTP = require('../constants/httpStatus');

const sendSuccess = (res, { statusCode = HTTP.OK, message = 'Success', data = null, pagination = null } = {}) => {
  const body = { success: true, statusCode, message };
  if (data !== null) body.data = data;
  if (pagination !== null) body.pagination = pagination;
  return res.status(statusCode).json(body);
};

const sendError = (res, { statusCode = HTTP.INTERNAL_SERVER_ERROR, message = 'Error', errorCode = null, errors = [] } = {}) => {
  const body = { success: false, statusCode, message };
  if (errorCode) body.errorCode = errorCode;
  if (errors.length) body.errors = errors;
  return res.status(statusCode).json(body);
};

const sendCreated = (res, message, data = null) => {
  return sendSuccess(res, { statusCode: HTTP.CREATED, message, data });
};

const sendNoContent = (res) => {
  return res.status(HTTP.NO_CONTENT).send();
};

module.exports = { sendSuccess, sendError, sendCreated, sendNoContent };
