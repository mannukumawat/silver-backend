'use strict';

const router = require('express').Router();
const paymentController = require('../../../controllers/payment.controller');
const { verifyToken } = require('../../../middlewares/auth.middleware');

router.use(verifyToken);

router.post('/initiate', paymentController.initiate);
router.post('/verify', paymentController.verify);
router.get('/history', paymentController.getHistory);

module.exports = router;
