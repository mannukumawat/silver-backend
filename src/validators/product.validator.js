'use strict';

const Joi = require('joi');

const create = Joi.object({
  name: Joi.string().trim().min(2).max(200).required(),
  slug: Joi.string().lowercase().trim().optional(),
  description: Joi.string().trim().max(5000).optional(),
  shortDescription: Joi.string().trim().max(300).optional(),
  category: Joi.string().hex().length(24).required(),
  subcategory: Joi.string().hex().length(24).optional(),
  price: Joi.number().positive().required(),
  discountPrice: Joi.number().positive().less(Joi.ref('price')).optional(),
  stock: Joi.number().integer().min(0).required(),
  sku: Joi.string().trim().optional(),
  weight: Joi.number().positive().optional(),
  material: Joi.string().trim().optional(),
  purity: Joi.string().trim().optional(),
  hallmark: Joi.boolean().optional(),
  stone: Joi.string().trim().optional(),
  occasion: Joi.array().items(Joi.string()).optional(),
  tags: Joi.array().items(Joi.string().lowercase()).optional(),
  isFeatured: Joi.boolean().optional(),
  metaTitle: Joi.string().trim().max(70).optional(),
  metaDescription: Joi.string().trim().max(160).optional(),
});

const update = create.fork(
  ['name', 'category', 'price', 'stock'],
  (schema) => schema.optional()
);

const updateStock = Joi.object({
  quantity: Joi.number().integer().positive().required(),
  operation: Joi.string().valid('increment', 'decrement').required(),
});

module.exports = { create, update, updateStock };
