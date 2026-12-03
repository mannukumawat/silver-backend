'use strict';

const BaseRepository = require('./base.repository');
const Product = require('../models/product.model');

class ProductRepository extends BaseRepository {
  constructor() {
    super(Product);
  }

  findBySlug(slug) {
    return Product.findOne({ slug, isActive: true })
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .lean();
  }

  findByCategory(categoryId, paginationOptions = {}) {
    return this.paginate(
      { category: categoryId, isActive: true },
      { ...paginationOptions, populate: [{ path: 'category', select: 'name slug' }] }
    );
  }

  search(query, paginationOptions = {}) {
    return this.paginate(
      { $text: { $search: query }, isActive: true },
      {
        ...paginationOptions,
        sort: { score: { $meta: 'textScore' }, createdAt: -1 },
      }
    );
  }

  filter(filters = {}, paginationOptions = {}) {
    const query = { isActive: true };
    if (filters.category) query.category = filters.category;
    if (filters.subcategory) query.subcategory = filters.subcategory;
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) query.price.$gte = Number(filters.minPrice);
      if (filters.maxPrice !== undefined) query.price.$lte = Number(filters.maxPrice);
    }
    if (filters.material) query.material = { $regex: filters.material, $options: 'i' };
    if (filters.purity) query.purity = filters.purity;
    if (filters.inStock) query.stock = { $gt: 0 };
    if (filters.tags && filters.tags.length) query.tags = { $in: filters.tags };
    return this.paginate(query, paginationOptions);
  }

  decrementStock(productId, quantity) {
    return Product.findByIdAndUpdate(
      productId,
      { $inc: { stock: -quantity } },
      { new: true }
    ).lean();
  }

  incrementStock(productId, quantity) {
    return Product.findByIdAndUpdate(
      productId,
      { $inc: { stock: quantity } },
      { new: true }
    ).lean();
  }

  updateRating(productId, distribution, count, average) {
    return Product.findByIdAndUpdate(productId, {
      'ratings.count': count,
      'ratings.average': average,
      'ratings.distribution': distribution,
    }, { new: true }).lean();
  }
}

module.exports = new ProductRepository();
