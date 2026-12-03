'use strict';

const getPaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const getSortParams = (query, allowedFields = []) => {
  const sort = {};
  if (!query.sortBy) return { createdAt: -1 };
  const field = query.sortBy;
  if (allowedFields.length && !allowedFields.includes(field)) return { createdAt: -1 };
  sort[field] = query.sortOrder === 'asc' ? 1 : -1;
  return sort;
};

const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

module.exports = { getPaginationParams, getSortParams, buildPaginationMeta };
