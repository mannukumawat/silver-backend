'use strict';

const userService = require('../services/user.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const getProfile = catchAsync(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  ApiResponse.success(res, MESSAGES.user.PROFILE_FETCHED, user);
});

const updateProfile = catchAsync(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  ApiResponse.success(res, MESSAGES.user.PROFILE_UPDATED, user);
});

const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await userService.changePassword(req.user.id, currentPassword, newPassword);
  ApiResponse.success(res, MESSAGES.user.PASSWORD_CHANGED);
});

const getAddresses = catchAsync(async (req, res) => {
  const addresses = await userService.getAddresses(req.user.id);
  ApiResponse.success(res, MESSAGES.user.ADDRESSES_FETCHED, addresses);
});

const addAddress = catchAsync(async (req, res) => {
  const user = await userService.addAddress(req.user.id, req.body);
  ApiResponse.created(res, MESSAGES.user.ADDRESS_ADDED, user.addresses);
});

const updateAddress = catchAsync(async (req, res) => {
  const user = await userService.updateAddress(req.user.id, req.params.addressId, req.body);
  ApiResponse.success(res, MESSAGES.user.ADDRESS_UPDATED, user.addresses);
});

const deleteAddress = catchAsync(async (req, res) => {
  await userService.deleteAddress(req.user.id, req.params.addressId);
  ApiResponse.success(res, MESSAGES.user.ADDRESS_DELETED);
});

module.exports = { getProfile, updateProfile, changePassword, getAddresses, addAddress, updateAddress, deleteAddress };
