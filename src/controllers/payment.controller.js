'use strict';

const paymentService = require('../services/payment.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const initiate = catchAsync(async (req, res) => {
  const result = await paymentService.initiate(req.body.orderId, req.user.id);
  ApiResponse.success(res, MESSAGES.payment.INITIATED, result);
});

const verify = catchAsync(async (req, res) => {
  const result = await paymentService.verify({ ...req.body, userId: req.user.id });
  ApiResponse.success(res, MESSAGES.payment.VERIFIED, result);
});

const getHistory = catchAsync(async (req, res) => {
  const result = await paymentService.getHistory(req.user.id, {
    page: req.query.page,
    limit: req.query.limit,
  });
  ApiResponse.paginated(res, MESSAGES.payment.HISTORY_FETCHED, result.data, result);
});

module.exports = { initiate, verify, getHistory };
