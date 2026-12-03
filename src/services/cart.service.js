'use strict';

const cartRepo = require('../repositories/cart.repository');
const productRepo = require('../repositories/product.repository');
const Coupon = require('../models/coupon.model');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');

const SHIPPING_THRESHOLD = 999;
const SHIPPING_COST = 99;

const calculateTotals = (items, couponDiscount = 0) => {
  const subtotal = items.reduce((sum, item) => {
    const price = item.discountPrice || item.price;
    return sum + price * item.quantity;
  }, 0);
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const discount = Math.min(couponDiscount, subtotal);
  const total = Math.max(0, subtotal + shipping - discount);
  return { subtotal, shipping, discount, total };
};

const getCart = async (userId) => {
  const cart = await cartRepo.findByUser(userId);
  if (!cart) return { items: [], totals: { subtotal: 0, discount: 0, shipping: 0, total: 0 } };
  return cart;
};

const addItem = async (userId, productId, quantity) => {
  const product = await productRepo.findById(productId);
  if (!product || !product.isActive) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
  if (product.stock < quantity) throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.product.INSUFFICIENT_STOCK, EC.PRODUCT_003);

  let cart = await cartRepo.addOrUpdateItem(userId, productId, quantity, product.price, product.discountPrice);
  const totals = calculateTotals(cart.items, cart.coupon?.discount || 0);
  cart = await cartRepo.updateTotals(userId, totals);
  return cartRepo.findByUser(userId);
};

const updateItem = async (userId, productId, quantity) => {
  const product = await productRepo.findById(productId);
  if (!product) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
  if (product.stock < quantity) throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.product.INSUFFICIENT_STOCK, EC.PRODUCT_003);

  let cart = await cartRepo.addOrUpdateItem(userId, productId, quantity, product.price, product.discountPrice);
  const totals = calculateTotals(cart.items, cart.coupon?.discount || 0);
  await cartRepo.updateTotals(userId, totals);
  return cartRepo.findByUser(userId);
};

const removeItem = async (userId, productId) => {
  let cart = await cartRepo.removeItem(userId, productId);
  if (!cart) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.cart.ITEM_NOT_IN_CART || 'Item not in cart', EC.CART_002);
  const totals = calculateTotals(cart.items, cart.coupon?.discount || 0);
  await cartRepo.updateTotals(userId, totals);
  return cartRepo.findByUser(userId);
};

const clearCart = async (userId) => {
  return cartRepo.clearItems(userId);
};

const applyCoupon = async (userId, code) => {
  const cart = await cartRepo.findByUser(userId);
  if (!cart || !cart.items.length) throw new ApiError(HTTP.BAD_REQUEST, 'Cart is empty');

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.coupon.NOT_FOUND, EC.COUPON_001);
  if (new Date() > coupon.expiryDate) throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.coupon.EXPIRED, EC.COUPON_002);
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.coupon.USAGE_LIMIT, EC.COUPON_003);
  }

  const subtotal = cart.items.reduce((s, i) => s + (i.discountPrice || i.price) * i.quantity, 0);
  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.coupon.MIN_ORDER, EC.COUPON_004);
  }

  let discount = coupon.type === 'percentage'
    ? (subtotal * coupon.value) / 100
    : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);

  const totals = calculateTotals(cart.items, discount);
  await cartRepo.updateTotals(userId, totals, {
    code: coupon.code,
    discount,
    couponId: coupon._id,
  });
  return cartRepo.findByUser(userId);
};

const removeCoupon = async (userId) => {
  let cart = await cartRepo.removeCoupon(userId);
  const totals = calculateTotals(cart.items, 0);
  await cartRepo.updateTotals(userId, totals);
  return cartRepo.findByUser(userId);
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, applyCoupon, removeCoupon };
