'use strict';

const { verifyAccessToken } = require('../config/jwt.config');
const userRepo = require('../repositories/user.repository');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');
const { ROLES, hasRole } = require('../constants/roles');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_005));
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await userRepo.findById(decoded.id, { select: 'name email role isActive isVerified' });
    if (!user) return next(new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_005));
    if (!user.isActive) return next(new ApiError(HTTP.FORBIDDEN, MESSAGES.auth.ACCOUNT_DISABLED, EC.AUTH_003));

    req.user = { id: decoded.id, email: user.email, role: user.role, name: user.name };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_EXPIRED, EC.AUTH_004));
    }
    return next(new ApiError(HTTP.UNAUTHORIZED, MESSAGES.auth.TOKEN_INVALID, EC.AUTH_005));
  }
};

const verifyRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(new ApiError(HTTP.UNAUTHORIZED, MESSAGES.UNAUTHORIZED, EC.AUTH_011));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(HTTP.FORBIDDEN, MESSAGES.FORBIDDEN, EC.AUTH_011));
  }
  next();
};

const verifyAdmin = verifyRole(ROLES.ADMIN, ROLES.SUPER_ADMIN);
const verifySuperAdmin = verifyRole(ROLES.SUPER_ADMIN);

module.exports = { verifyToken, verifyRole, verifyAdmin, verifySuperAdmin };
