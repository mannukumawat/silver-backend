'use strict';

class ApiResponse {
  constructor(statusCode, message, data = null, pagination = null) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    if (data !== null) this.data = data;
    if (pagination !== null) this.pagination = pagination;
  }

  static success(res, message, data = null, statusCode = 200) {
    return res.status(statusCode).json(new ApiResponse(statusCode, message, data));
  }

  static created(res, message, data = null) {
    return res.status(201).json(new ApiResponse(201, message, data));
  }

  static paginated(res, message, data, { page, limit, total }) {
    const totalPages = Math.ceil(total / limit);
    const pagination = {
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
    return res.status(200).json(new ApiResponse(200, message, data, pagination));
  }

  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = ApiResponse;
