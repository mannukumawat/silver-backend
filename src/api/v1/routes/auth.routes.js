'use strict';

const router = require('express').Router();
const authController = require('../../../controllers/auth.controller');
const { validateBody } = require('../../../middlewares/validate.middleware');
const { verifyToken } = require('../../../middlewares/auth.middleware');
const { authLimiter } = require('../../../middlewares/rateLimiter.middleware');
const authValidator = require('../../../validators/auth.validator');

router.post('/register', authLimiter, validateBody(authValidator.register), authController.register);
router.post('/login', authLimiter, validateBody(authValidator.login), authController.login);
router.post('/logout', verifyToken, authController.logout);
router.post('/refresh-token', validateBody(authValidator.refreshToken), authController.refreshToken);
router.get('/verify-email', authController.verifyEmail);
router.post('/forgot-password', authLimiter, validateBody(authValidator.forgotPassword), authController.forgotPassword);
router.post('/reset-password', validateBody(authValidator.resetPassword), authController.resetPassword);

module.exports = router;
