'use strict';

const userRepo = require('../repositories/user.repository');
const { hashPassword, comparePassword } = require('../helpers/auth.helper');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');

const getProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.NOT_FOUND, EC.USER_001);
  return user;
};

const updateProfile = async (userId, updates) => {
  const allowed = ['name', 'phone', 'dob', 'gender', 'anniversary', 'avatar'];
  const data = {};
  allowed.forEach(k => { if (updates[k] !== undefined) data[k] = updates[k]; });

  if (data.phone) {
    const existing = await userRepo.findByPhone(data.phone);
    if (existing && existing._id.toString() !== userId) {
      throw new ApiError(HTTP.CONFLICT, MESSAGES.auth.PHONE_ALREADY_EXISTS, EC.AUTH_008);
    }
  }

  return userRepo.updateById(userId, data);
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await userRepo.findByIdWithPassword(userId);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.NOT_FOUND, EC.USER_001);

  const isMatch = await comparePassword(currentPassword, user.password);
  if (!isMatch) throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.user.WRONG_PASSWORD, EC.USER_004);

  const hashed = await hashPassword(newPassword);
  await userRepo.updateById(userId, { password: hashed, refreshToken: null });
};

const getAddresses = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.NOT_FOUND, EC.USER_001);
  return user.addresses;
};

const addAddress = async (userId, addressData) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.NOT_FOUND, EC.USER_001);
  if (user.addresses.length >= 10) {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.user.MAX_ADDRESSES, EC.USER_003);
  }

  if (addressData.isDefault || user.addresses.length === 0) {
    addressData.isDefault = true;
    await userRepo.updateMany({ _id: userId }, { 'addresses.$[].isDefault': false });
  }

  return userRepo.addAddress(userId, addressData);
};

const updateAddress = async (userId, addressId, data) => {
  const user = await userRepo.updateAddress(userId, addressId, data);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.ADDRESS_NOT_FOUND, EC.USER_002);
  if (data.isDefault) await userRepo.setDefaultAddress(userId, addressId);
  return user;
};

const deleteAddress = async (userId, addressId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.NOT_FOUND, EC.USER_001);
  const addr = user.addresses.find(a => a._id.toString() === addressId);
  if (!addr) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.ADDRESS_NOT_FOUND, EC.USER_002);
  return userRepo.deleteAddress(userId, addressId);
};

module.exports = { getProfile, updateProfile, changePassword, getAddresses, addAddress, updateAddress, deleteAddress };
