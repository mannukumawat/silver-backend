'use strict';

const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { env } = require('./env.config');
const ApiError = require('../utils/ApiError');
const HTTP = require('../constants/httpStatus');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE = env.upload.maxSizeMB * 1024 * 1024;

const diskStorage = (destination) => multer.diskStorage({
  destination: (req, file, cb) => cb(null, `${env.upload.path}/${destination}`),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(HTTP.BAD_REQUEST, 'Only JPEG, PNG, and WebP images are allowed'), false);
  }
};

const productUpload = multer({
  storage: diskStorage('products'),
  fileFilter: imageFilter,
  limits: { fileSize: MAX_SIZE, files: 10 },
});

const avatarUpload = multer({
  storage: diskStorage('avatars'),
  fileFilter: imageFilter,
  limits: { fileSize: MAX_SIZE, files: 1 },
});

module.exports = { productUpload, avatarUpload };
