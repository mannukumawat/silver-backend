'use strict';

const crypto = require('crypto');
const Payment = require('../models/payment.model');
const { Order } = require('../models/order.model');
const { env } = require('../config/env.config');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');
const logger = require('../utils/logger');

const initiate = async (orderId, userId) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.order.NOT_FOUND);
  if (order.paymentStatus === 'paid') throw new ApiError(HTTP.CONFLICT, 'Already paid');

  const payment = await Payment.create({
    order: orderId,
    user: userId,
    amount: order.amounts.total,
    method: order.paymentMethod,
    status: 'pending',
  });

  if (order.paymentMethod === 'razorpay') {
    return {
      paymentId: payment._id,
      amount: order.amounts.total * 100,
      currency: 'INR',
      keyId: env.payment.razorpay.keyId,
      orderId: payment._id.toString(),
    };
  }

  return { paymentId: payment._id, method: order.paymentMethod };
};

const verify = async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentId, orderId, userId }) => {
  const payment = await Payment.findOne({ _id: paymentId, user: userId });
  if (!payment) throw new ApiError(HTTP.NOT_FOUND, 'Payment not found');

  if (razorpaySignature) {
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSig = crypto
      .createHmac('sha256', env.payment.razorpay.keySecret)
      .update(body)
      .digest('hex');

    if (expectedSig !== razorpaySignature) {
      await Payment.findByIdAndUpdate(paymentId, { status: 'failed', failureReason: 'Signature mismatch' });
      throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.payment.FAILED, EC.PAYMENT_002);
    }
  }

  await Payment.findByIdAndUpdate(paymentId, {
    status: 'completed',
    gatewayPaymentId: razorpayPaymentId,
    gatewaySignature: razorpaySignature,
    paidAt: new Date(),
  });

  await Order.findByIdAndUpdate(orderId, {
    paymentStatus: 'paid',
    orderStatus: 'confirmed',
    $push: { timeline: { status: 'confirmed', message: 'Payment received. Order confirmed.' } },
  });

  return { verified: true };
};

const refund = async (paymentId, amount, reason, adminId) => {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ApiError(HTTP.NOT_FOUND, 'Payment not found');
  if (payment.status === 'refunded') throw new ApiError(HTTP.CONFLICT, 'Already refunded', EC.PAYMENT_004);

  logger.info(`Initiating refund for payment ${paymentId}, amount: ${amount}`);

  payment.refunds.push({ amount, reason, status: 'pending' });
  const totalRefunded = payment.refunds.reduce((s, r) => s + r.amount, 0);
  payment.status = totalRefunded >= payment.amount ? 'refunded' : 'partially_refunded';
  await payment.save();

  return payment;
};

const getHistory = async (userId, { page = 1, limit = 10 } = {}) => {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    Payment.find({ user: userId }).sort({ createdAt: -1 }).skip(skip).limit(limit)
      .populate('order', 'orderNumber amounts.total orderStatus').lean(),
    Payment.countDocuments({ user: userId }),
  ]);
  return { data, total, page, limit };
};

module.exports = { initiate, verify, refund, getHistory };
