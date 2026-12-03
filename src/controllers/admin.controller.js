'use strict';

const userRepo = require('../repositories/user.repository');
const productRepo = require('../repositories/product.repository');
const orderRepo = require('../repositories/order.repository');
const orderService = require('../services/order.service');
const paymentService = require('../services/payment.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const getDashboard = catchAsync(async (req, res) => {
  const [orderStats, userStats, productCount] = await Promise.all([
    orderRepo.getDashboardStats(),
    userRepo.getAdminStats(),
    productRepo.count({ isActive: true }),
  ]);

  ApiResponse.success(res, MESSAGES.admin.DASHBOARD_FETCHED, {
    orders: orderStats[0],
    users: userStats,
    products: productCount,
  });
});

const getUsers = catchAsync(async (req, res) => {
  const result = await userRepo.paginate(
    { role: req.query.role, isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined },
    { page: parseInt(req.query.page) || 1, limit: parseInt(req.query.limit) || 20, sort: { createdAt: -1 } }
  );
  ApiResponse.paginated(res, 'Users fetched', result.data, result.pagination);
});

const blockUser = catchAsync(async (req, res) => {
  await userRepo.updateById(req.params.userId, { isActive: false });
  ApiResponse.success(res, MESSAGES.admin.USER_BLOCKED);
});

const unblockUser = catchAsync(async (req, res) => {
  await userRepo.updateById(req.params.userId, { isActive: true });
  ApiResponse.success(res, MESSAGES.admin.USER_UNBLOCKED);
});

const getAllOrders = catchAsync(async (req, res) => {
  const result = await orderRepo.paginate(
    req.query.status ? { orderStatus: req.query.status } : {},
    {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
      sort: { createdAt: -1 },
      populate: [{ path: 'user', select: 'name email phone' }],
    }
  );
  ApiResponse.paginated(res, 'Orders fetched', result.data, result.pagination);
});

const getOrderDetail = catchAsync(async (req, res) => {
  const order = await orderService.getById(req.params.orderId);
  ApiResponse.success(res, MESSAGES.order.FETCHED, order);
});

const updateOrderStatus = catchAsync(async (req, res) => {
  const order = await orderService.updateStatus(req.params.orderId, req.body.status, req.user.id);
  ApiResponse.success(res, MESSAGES.order.STATUS_UPDATED, order);
});

const refundPayment = catchAsync(async (req, res) => {
  const result = await paymentService.refund(req.params.paymentId, req.body.amount, req.body.reason, req.user.id);
  ApiResponse.success(res, MESSAGES.payment.REFUND_INITIATED, result);
});

const getRevenue = catchAsync(async (req, res) => {
  const start = new Date(req.query.startDate || new Date(new Date().setDate(1)));
  const end = new Date(req.query.endDate || new Date());
  const data = await orderRepo.getRevenueSummary(start, end);
  ApiResponse.success(res, 'Revenue fetched', data);
});

module.exports = { getDashboard, getUsers, blockUser, unblockUser, getAllOrders, getOrderDetail, updateOrderStatus, refundPayment, getRevenue };
