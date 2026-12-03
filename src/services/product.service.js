'use strict';

const productRepo = require('../repositories/product.repository');
const { slugify } = require('../helpers/string.helper');
const { getPaginationParams, getSortParams } = require('../utils/pagination');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');
const EC = require('../constants/errorCodes');
const MESSAGES = require('../constants/messages');

const SORT_ALLOWED = ['price', 'createdAt', 'name', 'ratings.average'];

const create = async (data) => {
  const slug = data.slug || slugify(data.name);
  const existing = await productRepo.findBySlug(slug);
  if (existing) throw new ApiError(HTTP.CONFLICT, MESSAGES.product.SLUG_EXISTS, EC.PRODUCT_002);

  return productRepo.create({ ...data, slug });
};

const update = async (productId, data) => {
  if (data.name && !data.slug) data.slug = slugify(data.name);
  if (data.slug) {
    const existing = await productRepo.findBySlug(data.slug);
    if (existing && existing._id.toString() !== productId) {
      throw new ApiError(HTTP.CONFLICT, MESSAGES.product.SLUG_EXISTS, EC.PRODUCT_002);
    }
  }
  const product = await productRepo.updateById(productId, data);
  if (!product) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
  return product;
};

const remove = async (productId) => {
  const product = await productRepo.deleteById(productId);
  if (!product) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
};

const getAll = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = getSortParams(query, SORT_ALLOWED);
  return productRepo.filter(
    {
      category: query.category,
      subcategory: query.subcategory,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      material: query.material,
      purity: query.purity,
      inStock: query.inStock === 'true',
      tags: query.tags ? query.tags.split(',') : undefined,
    },
    { page, limit, sort, populate: [{ path: 'category', select: 'name slug' }] }
  );
};

const getBySlug = async (slug) => {
  const product = await productRepo.findBySlug(slug);
  if (!product) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
  return product;
};

const getById = async (id) => {
  const product = await productRepo.findById(id, { populate: [{ path: 'category', select: 'name slug' }] });
  if (!product) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
  return product;
};

const search = async (query) => {
  const { page, limit } = getPaginationParams(query);
  if (!query.q) throw new ApiError(HTTP.BAD_REQUEST, 'Search query required');
  return productRepo.search(query.q, { page, limit });
};

const updateStock = async (productId, quantity, operation = 'decrement') => {
  if (operation === 'decrement') {
    const product = await productRepo.findById(productId);
    if (!product) throw new ApiError(HTTP.NOT_FOUND, MESSAGES.product.NOT_FOUND, EC.PRODUCT_001);
    if (product.stock < quantity) throw new ApiError(HTTP.BAD_REQUEST, MESSAGES.product.INSUFFICIENT_STOCK, EC.PRODUCT_003);
    return productRepo.decrementStock(productId, quantity);
  }
  return productRepo.incrementStock(productId, quantity);
};

module.exports = { create, update, remove, getAll, getBySlug, getById, search, updateStock };
