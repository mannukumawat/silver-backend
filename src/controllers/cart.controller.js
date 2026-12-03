'use strict';

const cartService = require('../services/cart.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const getCart = catchAsync(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  ApiResponse.success(res, MESSAGES.cart.FETCHED, cart);
});

const addItem = catchAsync(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await cartService.addItem(req.user.id, productId, quantity);
  ApiResponse.success(res, MESSAGES.cart.ITEM_ADDED, cart);
});

const updateItem = catchAsync(async (req, res) => {
  const { quantity } = req.body;
  const cart = await cartService.updateItem(req.user.id, req.params.productId, quantity);
  ApiResponse.success(res, MESSAGES.cart.ITEM_UPDATED, cart);
});

const removeItem = catchAsync(async (req, res) => {
  const cart = await cartService.removeItem(req.user.id, req.params.productId);
  ApiResponse.success(res, MESSAGES.cart.ITEM_REMOVED, cart);
});

const clearCart = catchAsync(async (req, res) => {
  await cartService.clearCart(req.user.id);
  ApiResponse.success(res, MESSAGES.cart.CLEARED);
});

const applyCoupon = catchAsync(async (req, res) => {
  const cart = await cartService.applyCoupon(req.user.id, req.body.code);
  ApiResponse.success(res, MESSAGES.cart.COUPON_APPLIED, cart);
});

const removeCoupon = catchAsync(async (req, res) => {
  const cart = await cartService.removeCoupon(req.user.id);
  ApiResponse.success(res, MESSAGES.cart.COUPON_REMOVED, cart);
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, applyCoupon, removeCoupon };
