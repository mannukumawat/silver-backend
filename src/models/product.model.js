'use strict';

const mongoose = require('mongoose');

const reviewSummarySchema = new mongoose.Schema({
  count: { type: Number, default: 0 },
  average: { type: Number, default: 0, min: 0, max: 5 },
  distribution: {
    1: { type: Number, default: 0 },
    2: { type: Number, default: 0 },
    3: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    5: { type: Number, default: 0 },
  },
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, trim: true, maxlength: 5000 },
  shortDescription: { type: String, trim: true, maxlength: 300 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subcategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: null, min: 0 },
  images: [{ url: String, alt: String, isPrimary: { type: Boolean, default: false } }],
  stock: { type: Number, required: true, min: 0, default: 0 },
  sku: { type: String, unique: true, sparse: true, trim: true },
  weight: { type: Number, min: 0 },
  material: { type: String, trim: true },
  purity: { type: String, trim: true },
  hallmark: { type: Boolean, default: false },
  stone: { type: String, trim: true },
  occasion: [{ type: String, trim: true }],
  tags: [{ type: String, lowercase: true, trim: true }],
  ratings: { type: reviewSummarySchema, default: () => ({}) },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  metaTitle: { type: String, trim: true },
  metaDescription: { type: String, trim: true },
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (doc, ret) => { delete ret.__v; return ret; } },
});

productSchema.virtual('discountPercent').get(function () {
  if (!this.discountPrice || this.discountPrice >= this.price) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

productSchema.index({ slug: 1 });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ price: 1, discountPrice: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
