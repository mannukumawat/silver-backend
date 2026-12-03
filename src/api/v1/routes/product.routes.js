'use strict';

const router = require('express').Router();
const productController = require('../../../controllers/product.controller');
const { verifyToken, verifyAdmin } = require('../../../middlewares/auth.middleware');
const { validateBody } = require('../../../middlewares/validate.middleware');
const { uploadProductImages } = require('../../../middlewares/upload.middleware');
const productValidator = require('../../../validators/product.validator');

// Public
router.get('/', productController.getAll);
router.get('/search', productController.search);
router.get('/:slug', productController.getBySlug);

// Admin only
router.post('/', verifyToken, verifyAdmin, uploadProductImages, validateBody(productValidator.create), productController.create);
router.put('/:id', verifyToken, verifyAdmin, validateBody(productValidator.update), productController.update);
router.delete('/:id', verifyToken, verifyAdmin, productController.remove);

module.exports = router;
