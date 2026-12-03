'use strict';

const { productUpload, avatarUpload } = require('../config/multer.config');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');

const handleMulterError = (err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return next(new ApiError(HTTP.BAD_REQUEST, `File too large. Max ${process.env.MAX_FILE_SIZE_MB || 5}MB allowed`));
  }
  if (err && err.code === 'LIMIT_FILE_COUNT') {
    return next(new ApiError(HTTP.BAD_REQUEST, 'Too many files'));
  }
  if (err) return next(err);
  next();
};

const uploadProductImages = (req, res, next) => {
  productUpload.array('images', 10)(req, res, (err) => handleMulterError(err, req, res, next));
};

const uploadAvatar = (req, res, next) => {
  avatarUpload.single('avatar')(req, res, (err) => handleMulterError(err, req, res, next));
};

module.exports = { uploadProductImages, uploadAvatar };
