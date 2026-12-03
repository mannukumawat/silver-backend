'use strict';

const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);
  ApiResponse.created(res, MESSAGES.auth.REGISTERED, result);
});

const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  ApiResponse.success(res, MESSAGES.auth.LOGIN_SUCCESS, result);
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.user.id);
  ApiResponse.success(res, MESSAGES.auth.LOGOUT_SUCCESS);
});

const refreshToken = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.refreshToken(refreshToken);
  ApiResponse.success(res, MESSAGES.auth.TOKEN_REFRESHED, tokens);
});

const verifyEmail = catchAsync(async (req, res) => {
  await authService.verifyEmail(req.query.token);
  ApiResponse.success(res, MESSAGES.auth.EMAIL_VERIFIED);
});

const forgotPassword = catchAsync(async (req, res) => {
  await authService.forgotPassword(req.body.email);
  ApiResponse.success(res, MESSAGES.auth.FORGOT_PASSWORD_EMAIL_SENT);
});

const resetPassword = catchAsync(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  ApiResponse.success(res, MESSAGES.auth.PASSWORD_RESET_SUCCESS);
});

module.exports = { register, login, logout, refreshToken, verifyEmail, forgotPassword, resetPassword };
