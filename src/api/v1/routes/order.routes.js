'use strict';

const router = require('express').Router();
const orderController = require('../../../controllers/order.controller');
const { verifyToken } = require('../../../middlewares/auth.middleware');
const { validateBody } = require('../../../middlewares/validate.middleware');
const orderValidator = require('../../../validators/order.validator');

router.use(verifyToken);

router.post('/', validateBody(orderValidator.placeOrder), orderController.placeOrder);
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getById);
router.post('/:id/cancel', orderController.cancel);
router.post('/:id/return', validateBody(orderValidator.initiateReturn), orderController.initiateReturn);

module.exports = router;
