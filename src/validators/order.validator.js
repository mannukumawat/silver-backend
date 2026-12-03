'use strict';

const Joi = require('joi');

const placeOrder = Joi.object({
  shippingAddressId: Joi.string().hex().length(24).required(),
  paymentMethod: Joi.string().valid('razorpay', 'cod', 'wallet').required(),
});

const updateStatus = Joi.object({
  status: Joi.string().valid(
    'pending', 'confirmed', 'processing', 'shipped', 'delivered',
    'cancelled', 'return_approved', 'return_rejected', 'refunded'
  ).required(),
});

const initiateReturn = Joi.object({
  reason: Joi.string().trim().min(10).max(500).required(),
});

const updateTracking = Joi.object({
  carrier: Joi.string().trim().required(),
  trackingNumber: Joi.string().trim().required(),
  estimatedDelivery: Joi.date().optional(),
});

module.exports = { placeOrder, updateStatus, initiateReturn, updateTracking };
