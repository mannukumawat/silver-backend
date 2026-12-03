'use strict';

const orderRepo = require('../repositories/order.repository');
const cartRepo = require('../repositories/cart.repository');
const productService = require('./product.service');
const { getPaginationParams } = require('../utils/pagination');
const { generateOrderNumber } = require('../helpers/string.helper');
const { sendOrderConfirmationEmail } = require('../helpers/email.helper');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');
const { addDays } = require('../helpers/date.helper');

const CANCELLABLE_STATUSES = ['pending', 'confirmed'];
const RETURNABLE_STATUSES = ['delivered'];
const RETURN_WINDOW_DAYS = 7;

const placeOrder = async (userId, { shippingAddressId, paymentMethod }, userEmail) => {
  const cart = await cartRepo.findByUser(userId);
  if (!cart || !cart.items.length) throw new ApiError(HTTP.BAD_REQUEST, 'Cart is empty');

  const items = [];
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) throw new ApiError(HTTP.BAD_REQUEST, `Product unavailable`);
    if (product.stock < item.quantity) {
      throw new ApiError(HTTP.BAD_REQUEST, `${product.name}: ${MESSAGES.product.INSUFFICIENT_STOCK}`, EC.PRODUCT_003);
    }
    items.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || null,
      quantity: item.quantity,
      price: item.price,
      discountPrice: item.discountPrice,
      finalPrice: item.discountPrice || item.price,
    });
  }

  const orderNumber = generateOrderNumber();
  const amounts = { ...cart.totals, subtotal: cart.totals.subtotal, total: cart.totals.total };

  const order = await orderRepo.create({
    orderNumber,
    user: userId,
    items,
    shippingAddress: shippingAddressId,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
    orderStatus: 'pending',
    coupon: cart.coupon,
    amounts,
    timeline: [{ status: 'pending', message: 'Order placed successfully' }],
  });

  for (const item of items) {
    await productService.updateStock(item.product, item.quantity, 'decrement');
  }

  await cartRepo.clearItems(userId);
  await sendOrderConfirmationEmail(userEmail, order).catch(() => {});

  return order;
};

const getOrders = async (userId, query) => {
  const { page, limit } = getPaginationParams(query);
  return orderRepo.findByUser(userId, { page, limit });
};

const getById = async (orderId, userId = null) => {
  const filter = userId ? { _id: orderId, user: userId } : { _id: orderId };
  const order = await orderRepo.findOne(filter, {
    populate: [
      { path: 'user', select: 'name email phone' },
      { path: 'items.product', select: 'name images slug' },
    ],
  });
  if (!order) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.order.NOT_FOUND, EC.ORDER_001);
  return order;
};

const cancel = async (orderId, userId) => {
  const order = await getById(orderId, userId);
  if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.order.CANNOT_CANCEL, EC.ORDER_002);
  }

  for (const item of order.items) {
    await productService.updateStock(item.product, item.quantity, 'increment');
  }

  return orderRepo.updateStatus(orderId, 'cancelled', {
    status: 'cancelled',
    message: 'Order cancelled by customer',
  });
};

const initiateReturn = async (orderId, userId, reason) => {
  const order = await getById(orderId, userId);
  if (!RETURNABLE_STATUSES.includes(order.orderStatus)) {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.order.CANNOT_CANCEL, EC.ORDER_002);
  }

  const deliveredAt = order.timeline.find(t => t.status === 'delivered')?.timestamp;
  if (deliveredAt && addDays(deliveredAt, RETURN_WINDOW_DAYS) < new Date()) {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.order.RETURN_WINDOW_EXPIRED, EC.ORDER_003);
  }

  return orderRepo.updateById(orderId, {
    orderStatus: 'return_requested',
    returnReason: reason,
    $push: { timeline: { status: 'return_requested', message: `Return requested: ${reason}` } },
  });
};

const updateStatus = async (orderId, status, updatedBy) => {
  const order = await orderRepo.findById(orderId);
  if (!order) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.order.NOT_FOUND, EC.ORDER_001);

  return orderRepo.updateStatus(orderId, status, {
    status,
    message: `Status updated to ${status}`,
    updatedBy,
  });
};

module.exports = { placeOrder, getOrders, getById, cancel, initiateReturn, updateStatus };
