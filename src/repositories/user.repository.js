'use strict';

const BaseRepository = require('./base.repository');
const User = require('../models/user.model');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  findByEmail(email, withPassword = false) {
    const q = User.findOne({ email: email.toLowerCase() });
    if (withPassword) q.select('+password +refreshToken');
    return q.lean();
  }

  findByPhone(phone) {
    return User.findOne({ phone }).lean();
  }

  findByIdWithPassword(id) {
    return User.findById(id).select('+password +refreshToken').lean();
  }

  updateRefreshToken(userId, token) {
    return User.findByIdAndUpdate(userId, { refreshToken: token }, { new: true });
  }

  addAddress(userId, address) {
    return User.findByIdAndUpdate(
      userId,
      { $push: { addresses: address } },
      { new: true, runValidators: true }
    ).lean();
  }

  updateAddress(userId, addressId, data) {
    const setFields = {};
    Object.keys(data).forEach(k => { setFields[`addresses.$.${k}`] = data[k]; });
    return User.findOneAndUpdate(
      { _id: userId, 'addresses._id': addressId },
      { $set: setFields },
      { new: true }
    ).lean();
  }

  deleteAddress(userId, addressId) {
    return User.findByIdAndUpdate(
      userId,
      { $pull: { addresses: { _id: addressId } } },
      { new: true }
    ).lean();
  }

  setDefaultAddress(userId, addressId) {
    return User.findByIdAndUpdate(
      userId,
      { 'addresses.$[].isDefault': false },
      { new: false }
    ).then(() => {
      return User.findOneAndUpdate(
        { _id: userId, 'addresses._id': addressId },
        { $set: { 'addresses.$.isDefault': true } },
        { new: true }
      ).lean();
    });
  }

  getAdminStats() {
    return User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          active: { $sum: { $cond: ['$isActive', 1, 0] } },
        },
      },
    ]);
  }
}

module.exports = new UserRepository();
