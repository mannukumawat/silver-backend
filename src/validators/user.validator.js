'use strict';

const Joi = require('joi');

const updateProfile = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).optional(),
  dob: Joi.date().max('now').optional(),
  gender: Joi.string().valid('male', 'female', 'other', 'prefer_not_to_say').optional(),
  anniversary: Joi.date().optional(),
});

const changePassword = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(8).max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .message('Password must have uppercase, lowercase and a number')
    .required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required()
    .messages({ 'any.only': 'Passwords do not match' }),
});

const addAddress = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
  line1: Joi.string().trim().min(5).max(200).required(),
  line2: Joi.string().trim().max(200).optional().allow(''),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().min(2).max(100).required(),
  pincode: Joi.string().pattern(/^\d{6}$/).required(),
  type: Joi.string().valid('home', 'work', 'other').optional(),
  isDefault: Joi.boolean().optional(),
});

const updateAddress = addAddress.fork(
  ['name', 'phone', 'line1', 'city', 'state', 'pincode'],
  (s) => s.optional()
);

module.exports = { updateProfile, changePassword, addAddress, updateAddress };
