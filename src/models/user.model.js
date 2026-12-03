'use strict';

const mongoose = require('mongoose');
const { ROLES } = require('../constants/roles');

const addressSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  line1: { type: String, required: true, trim: true },
  line2: { type: String, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, match: /^\d{6}$/ },
  type: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
  isDefault: { type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
  email: {
    type: String, required: [true, 'Email is required'],
    unique: true, lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  password: { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
  phone: { type: String, unique: true, sparse: true, match: /^[6-9]\d{9}$/ },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.CUSTOMER },
  avatar: { type: String, default: null },
  dob: { type: Date, default: null },
  gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], default: null },
  anniversary: { type: Date, default: null },
  addresses: { type: [addressSchema], default: [] },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  refreshToken: { type: String, default: null, select: false },
  lastLogin: { type: Date, default: null },
  loginCount: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (doc, ret) => { delete ret.password; delete ret.refreshToken; delete ret.__v; return ret; } },
  toObject: { virtuals: true },
});

userSchema.virtual('defaultAddress').get(function () {
  return this.addresses.find(a => a.isDefault) || this.addresses[0] || null;
});

userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ role: 1, isActive: 1 });

const User = mongoose.model('User', userSchema);
module.exports = User;
