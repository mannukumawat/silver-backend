'use strict';

const mongoose = require('mongoose');

const refundSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  reason: { type: String },
  gatewayRefundId: { type: String },
  status: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
  processedAt: { type: Date, default: null },
}, { _id: true, timestamps: true });

const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  method: { type: String, enum: ['razorpay', 'cod', 'wallet'], required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded'], default: 'pending' },
  gatewayOrderId: { type: String, default: null },
  gatewayPaymentId: { type: String, default: null },
  gatewaySignature: { type: String, default: null },
  gatewayResponse: { type: mongoose.Schema.Types.Mixed, default: null },
  refunds: { type: [refundSchema], default: [] },
  paidAt: { type: Date, default: null },
  failureReason: { type: String, default: null },
}, {
  timestamps: true,
  toJSON: { transform: (doc, ret) => { delete ret.__v; return ret; } },
});

paymentSchema.index({ order: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ gatewayPaymentId: 1 });

const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;
