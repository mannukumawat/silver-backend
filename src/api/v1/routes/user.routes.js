'use strict';

const router = require('express').Router();
const userController = require('../../../controllers/user.controller');
const { verifyToken } = require('../../../middlewares/auth.middleware');
const { validateBody } = require('../../../middlewares/validate.middleware');
const { uploadAvatar } = require('../../../middlewares/upload.middleware');
const userValidator = require('../../../validators/user.validator');

router.use(verifyToken);

router.get('/profile', userController.getProfile);
router.put('/profile', validateBody(userValidator.updateProfile), userController.updateProfile);
router.post('/profile/avatar', uploadAvatar, userController.updateProfile);
router.post('/change-password', validateBody(userValidator.changePassword), userController.changePassword);

router.get('/addresses', userController.getAddresses);
router.post('/addresses', validateBody(userValidator.addAddress), userController.addAddress);
router.put('/addresses/:addressId', validateBody(userValidator.updateAddress), userController.updateAddress);
router.delete('/addresses/:addressId', userController.deleteAddress);

module.exports = router;
