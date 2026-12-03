'use strict';

const BaseRepository = require('./base.repository');
const Cart = require('../models/cart.model');

class CartRepository extends BaseRepository {
  constructor() {
    super(Cart);
  }

  findByUser(userId) {
    return Cart.findOne({ user: userId })
      .populate({
        path: 'items.product',
        select: 'name images price discountPrice stock isActive slug',
      })
      .lean();
  }

  findOrCreate(userId) {
    return Cart.findOneAndUpdate(
      { user: userId },
      { $setOnInsert: { user: userId, items: [], totals: {} } },
      { new: true, upsert: true }
    ).lean();
  }

  addOrUpdateItem(userId, productId, quantity, price, discountPrice) {
    return Cart.findOneAndUpdate(
      { user: userId, 'items.product': productId },
      { $set: { 'items.$.quantity': quantity, 'items.$.price': price, 'items.$.discountPrice': discountPrice } },
      { new: true }
    ).then(cart => {
      if (cart) return cart.lean ? cart.lean() : cart;
      return Cart.findOneAndUpdate(
        { user: userId },
        { $push: { items: { product: productId, quantity, price, discountPrice } } },
        { new: true, upsert: true }
      ).lean();
    });
  }

  removeItem(userId, productId) {
    return Cart.findOneAndUpdate(
      { user: userId },
      { $pull: { items: { product: productId } } },
      { new: true }
    ).lean();
  }

  clearItems(userId) {
    return Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [], coupon: { code: null, discount: 0, couponId: null }, totals: { subtotal: 0, discount: 0, shipping: 0, total: 0 } } },
      { new: true }
    ).lean();
  }

  updateTotals(userId, totals, coupon = null) {
    const update = { totals };
    if (coupon !== null) update.coupon = coupon;
    return Cart.findOneAndUpdate({ user: userId }, { $set: update }, { new: true }).lean();
  }

  removeCoupon(userId) {
    return Cart.findOneAndUpdate(
      { user: userId },
      { $set: { 'coupon.code': null, 'coupon.discount': 0, 'coupon.couponId': null } },
      { new: true }
    ).lean();
  }
}

module.exports = new CartRepository();
