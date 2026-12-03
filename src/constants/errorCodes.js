'use strict';

const ERROR_CODES = {
  // Auth
  AUTH_001: 'AUTH_001', // Invalid credentials
  AUTH_002: 'AUTH_002', // Account not verified
  AUTH_003: 'AUTH_003', // Account disabled
  AUTH_004: 'AUTH_004', // Token expired
  AUTH_005: 'AUTH_005', // Token invalid
  AUTH_006: 'AUTH_006', // Refresh token invalid
  AUTH_007: 'AUTH_007', // Email already registered
  AUTH_008: 'AUTH_008', // Phone already registered
  AUTH_009: 'AUTH_009', // Password too weak
  AUTH_010: 'AUTH_010', // Reset token expired/invalid
  AUTH_011: 'AUTH_011', // Unauthorized access

  // User
  USER_001: 'USER_001', // User not found
  USER_002: 'USER_002', // Address not found
  USER_003: 'USER_003', // Max addresses reached
  USER_004: 'USER_004', // Current password incorrect

  // Product
  PRODUCT_001: 'PRODUCT_001', // Product not found
  PRODUCT_002: 'PRODUCT_002', // Slug already exists
  PRODUCT_003: 'PRODUCT_003', // Insufficient stock
  PRODUCT_004: 'PRODUCT_004', // Category not found
  PRODUCT_005: 'PRODUCT_005', // Invalid product data

  // Order
  ORDER_001: 'ORDER_001', // Order not found
  ORDER_002: 'ORDER_002', // Order cannot be cancelled
  ORDER_003: 'ORDER_003', // Return window expired
  ORDER_004: 'ORDER_004', // Invalid order status transition
  ORDER_005: 'ORDER_005', // Payment required

  // Cart
  CART_001: 'CART_001', // Cart not found
  CART_002: 'CART_002', // Item not in cart
  CART_003: 'CART_003', // Max quantity exceeded

  // Coupon
  COUPON_001: 'COUPON_001', // Coupon not found
  COUPON_002: 'COUPON_002', // Coupon expired
  COUPON_003: 'COUPON_003', // Coupon usage limit reached
  COUPON_004: 'COUPON_004', // Minimum order not met
  COUPON_005: 'COUPON_005', // Coupon already applied

  // Payment
  PAYMENT_001: 'PAYMENT_001', // Payment failed
  PAYMENT_002: 'PAYMENT_002', // Payment verification failed
  PAYMENT_003: 'PAYMENT_003', // Refund failed
  PAYMENT_004: 'PAYMENT_004', // Already refunded

  // Validation
  VALIDATION_001: 'VALIDATION_001', // Validation failed
  VALIDATION_002: 'VALIDATION_002', // Required field missing
  VALIDATION_003: 'VALIDATION_003', // Invalid file type
  VALIDATION_004: 'VALIDATION_004', // File too large

  // Server
  SERVER_001: 'SERVER_001', // Internal server error
  SERVER_002: 'SERVER_002', // Database error
  SERVER_003: 'SERVER_003', // External service error
};

module.exports = ERROR_CODES;
