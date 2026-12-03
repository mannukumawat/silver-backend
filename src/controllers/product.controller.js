'use strict';

const productService = require('../services/product.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/ApiResponse');
const MESSAGES = require('../constants/messages');

const create = catchAsync(async (req, res) => {
  const images = (req.files || []).map((f, i) => ({
    url: `/uploads/products/${f.filename}`,
    alt: req.body.name,
    isPrimary: i === 0,
  }));
  const product = await productService.create({ ...req.body, images });
  ApiResponse.created(res, MESSAGES.product.CREATED, product);
});

const update = catchAsync(async (req, res) => {
  const product = await productService.update(req.params.id, req.body);
  ApiResponse.success(res, MESSAGES.product.UPDATED, product);
});

const remove = catchAsync(async (req, res) => {
  await productService.remove(req.params.id);
  ApiResponse.success(res, MESSAGES.product.DELETED);
});

const getAll = catchAsync(async (req, res) => {
  const result = await productService.getAll(req.query);
  ApiResponse.paginated(res, MESSAGES.product.LIST_FETCHED, result.data, result.pagination);
});

const getBySlug = catchAsync(async (req, res) => {
  const product = await productService.getBySlug(req.params.slug);
  ApiResponse.success(res, MESSAGES.product.FETCHED, product);
});

const search = catchAsync(async (req, res) => {
  const result = await productService.search(req.query);
  ApiResponse.paginated(res, MESSAGES.product.LIST_FETCHED, result.data, result.pagination);
});

module.exports = { create, update, remove, getAll, getBySlug, search };
