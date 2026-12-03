'use strict';

const userRepo = require('../repositories/user.repository');
const { hashPassword, comparePassword, generateTokenPair } = require('../helpers/auth.helper');
const { signEmailToken, signResetToken, verifyEmailToken, verifyResetToken, verifyRefreshToken } = require('../config/jwt.config');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../helpers/email.helper');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');

const register = async ({ name, email, phone, password }) => {
  const existing = await userRepo.findByEmail(email);
  if (existing) throw new ApiError(HTTP.CONFLICT, MESSAGES.auth.EMAIL_ALREADY_EXISTS, EC.AUTH_007);

  if (phone) {
    const existingPhone = await userRepo.findByPhone(phone);
    if (existingPhone) throw new ApiError(HTTP.CONFLICT, MESSAGES.auth.PHONE_ALREADY_EXISTS, EC.AUTH_008);
  }

  const hashedPassword = await hashPassword(password);
  const user = await userRepo.create({ name, email, phone, password: hashedPassword });

  const emailToken = signEmailToken({ id: user._id });
  await sendVerificationEmail(email, emailToken);

  return { userId: user._id, email: user.email };
};

const login = async ({ email, password }) => {
  const user = await userRepo.findByEmail(email, true);
  if (!user) throw new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.INVALID_CREDENTIALS, EC.AUTH_001);

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.INVALID_CREDENTIALS, EC.AUTH_001);

  if (!user.isVerified) throw new ApiError(HTTP.FORBIDDEN, MESSAGES.auth.ACCOUNT_NOT_VERIFIED, EC.AUTH_002);
  if (!user.isActive) throw new ApiError(HTTP.FORBIDDEN, MESSAGES.auth.ACCOUNT_DISABLED, EC.AUTH_003);

  const tokens = generateTokenPair(user);
  await userRepo.updateRefreshToken(user._id, tokens.refreshToken);
  await userRepo.updateById(user._id, { lastLogin: new Date(), $inc: { loginCount: 1 } });

  const { password: _, refreshToken: __, ...safeUser } = user;
  return { user: safeUser, ...tokens };
};

const logout = async (userId) => {
  await userRepo.updateRefreshToken(userId, null);
};

const refreshToken = async (token) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_006);
  }

  const user = await userRepo.findByIdWithPassword(decoded.id);
  if (!user || user.refreshToken !== token) {
    throw new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_006);
  }

  const tokens = generateTokenPair(user);
  await userRepo.updateRefreshToken(user._id, tokens.refreshToken);
  return tokens;
};

const verifyEmail = async (token) => {
  let decoded;
  try {
    decoded = verifyEmailToken(token);
  } catch {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_005);
  }

  const user = await userRepo.findById(decoded.id);
  if (!user) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.user.NOT_FOUND, EC.USER_001);
  if (user.isVerified) return;

  await userRepo.updateById(decoded.id, { isVerified: true });
};

const forgotPassword = async (email) => {
  const user = await userRepo.findByEmail(email);
  if (!user) return;

  const resetToken = signResetToken({ id: user._id });
  await sendPasswordResetEmail(email, resetToken);
};

const resetPassword = async (token, newPassword) => {
  let decoded;
  try {
    decoded = verifyResetToken(token);
  } catch {
    throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_010);
  }

  const hashed = await hashPassword(newPassword);
  await userRepo.updateById(decoded.id, { password: hashed, refreshToken: null });
};

module.exports = { register, login, logout, refreshToken, verifyEmail, forgotPassword, resetPassword };
