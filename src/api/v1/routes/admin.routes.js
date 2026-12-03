'use strict';

const router = require('express').Router();
const adminController = require('../../../controllers/admin.controller');
const { verifyToken, verifyAdmin } = require('../../../middlewares/auth.middleware');
const { validateBody } = require('../../../middlewares/validate.middleware');
const orderValidator = require('../../../validators/order.validator');

router.use(verifyToken, verifyAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboard);
router.get('/revenue', adminController.getRevenue);

// Users
router.get('/users', adminController.getUsers);
router.patch('/users/:userId/block', adminController.blockUser);
router.patch('/users/:userId/unblock', adminController.unblockUser);

// Orders
router.get('/orders', adminController.getAllOrders);
router.get('/orders/:orderId', adminController.getOrderDetail);
router.patch('/orders/:orderId/status', validateBody(orderValidator.updateStatus), adminController.updateOrderStatus);

// Payments
router.post('/payments/:paymentId/refund', adminController.refundPayment);

module.exports = router;
