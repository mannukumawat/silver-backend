'use strict';

const orderService = require('../services/order.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const placeOrder = catchAsync(async (req, res) => {
  const order = await orderService.placeOrder(req.user.id, req.body, req.user.email);
  ApiResponse.created(res, MESSAGES.order.PLACED, order);
});

const getOrders = catchAsync(async (req, res) => {
  const result = await orderService.getOrders(req.user.id, req.query);
  ApiResponse.paginated(res, MESSAGES.order.LIST_FETCHED, result.data, result.pagination);
});

const getById = catchAsync(async (req, res) => {
  const order = await orderService.getById(req.params.id, req.user.id);
  ApiResponse.success(res, MESSAGES.order.FETCHED, order);
});

const cancel = catchAsync(async (req, res) => {
  const order = await orderService.cancel(req.params.id, req.user.id);
  ApiResponse.success(res, MESSAGES.order.CANCELLED, order);
});

const initiateReturn = catchAsync(async (req, res) => {
  const order = await orderService.initiateReturn(req.params.id, req.user.id, req.body.reason);
  ApiResponse.success(res, MESSAGES.order.RETURN_INITIATED, order);
});

module.exports = { placeOrder, getOrders, getById, cancel, initiateReturn };
