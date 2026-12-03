'use strict';

const { buildPaginationMeta } = require('../utils/pagination');

class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id, options = {}) {
    const { populate = [], select = '' } = options;
    let query = this.model.findById(id);
    if (select) query = query.select(select);
    populate.forEach(p => { query = query.populate(p); });
    return query.lean();
  }

  async findOne(filter, options = {}) {
    const { populate = [], select = '', sort = {} } = options;
    let query = this.model.findOne(filter).sort(sort);
    if (select) query = query.select(select);
    populate.forEach(p => { query = query.populate(p); });
    return query.lean();
  }

  async find(filter = {}, options = {}) {
    const { populate = [], select = '', sort = { createdAt: -1 } } = options;
    let query = this.model.find(filter).sort(sort);
    if (select) query = query.select(select);
    populate.forEach(p => { query = query.populate(p); });
    return query.lean();
  }

  async paginate(filter = {}, { page = 1, limit = 10, sort = { createdAt: -1 }, populate = [], select = '' } = {}) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      (() => {
        let q = this.model.find(filter).sort(sort).skip(skip).limit(limit);
        if (select) q = q.select(select);
        populate.forEach(p => { q = q.populate(p); });
        return q.lean();
      })(),
      this.model.countDocuments(filter),
    ]);
    return { data, pagination: buildPaginationMeta(total, page, limit) };
  }

  async create(data) {
    const doc = new this.model(data);
    return doc.save();
  }

  async createMany(dataArray) {
    return this.model.insertMany(dataArray, { ordered: false });
  }

  async updateById(id, update, options = { new: true, runValidators: true }) {
    return this.model.findByIdAndUpdate(id, update, options).lean();
  }

  async updateOne(filter, update, options = { new: true, runValidators: true }) {
    return this.model.findOneAndUpdate(filter, update, options).lean();
  }

  async updateMany(filter, update) {
    return this.model.updateMany(filter, update);
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id).lean();
  }

  async deleteOne(filter) {
    return this.model.findOneAndDelete(filter).lean();
  }

  async deleteMany(filter) {
    return this.model.deleteMany(filter);
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }

  async exists(filter) {
    return this.model.exists(filter);
  }

  async aggregate(pipeline) {
    return this.model.aggregate(pipeline);
  }
}

module.exports = BaseRepository;
