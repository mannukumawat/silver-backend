'use strict';

const MESSAGES = {
  // Auth
  auth: {
    REGISTERED: 'Registration successful. Please verify your email.',
    LOGIN_SUCCESS: 'Login successful.',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    TOKEN_REFRESHED: 'Token refreshed successfully.',
    EMAIL_VERIFIED: 'Email verified successfully.',
    FORGOT_PASSWORD_EMAIL_SENT: 'Password reset link sent to your email.',
    PASSWORD_RESET_SUCCESS: 'Password reset successfully.',
    INVALID_CREDENTIALS: 'Invalid email or password.',
    ACCOUNT_NOT_VERIFIED: 'Please verify your email before logging in.',
    ACCOUNT_DISABLED: 'Your account has been disabled. Contact support.',
    TOKEN_EXPIRED: 'Session expired. Please login again.',
    TOKEN_INVALID: 'Invalid token.',
    EMAIL_ALREADY_EXISTS: 'Email is already registered.',
    PHONE_ALREADY_EXISTS: 'Phone number is already registered.',
  },

  // User
  user: {
    PROFILE_FETCHED: 'Profile fetched successfully.',
    PROFILE_UPDATED: 'Profile updated successfully.',
    PASSWORD_CHANGED: 'Password changed successfully.',
    ADDRESS_ADDED: 'Address added successfully.',
    ADDRESS_UPDATED: 'Address updated successfully.',
    ADDRESS_DELETED: 'Address deleted successfully.',
    ADDRESSES_FETCHED: 'Addresses fetched successfully.',
    NOT_FOUND: 'User not found.',
    ADDRESS_NOT_FOUND: 'Address not found.',
    MAX_ADDRESSES: 'Maximum 10 addresses allowed.',
    WRONG_PASSWORD: 'Current password is incorrect.',
  },

  // Product
  product: {
    CREATED: 'Product created successfully.',
    UPDATED: 'Product updated successfully.',
    DELETED: 'Product deleted successfully.',
    FETCHED: 'Product fetched successfully.',
    LIST_FETCHED: 'Products fetched successfully.',
    NOT_FOUND: 'Product not found.',
    SLUG_EXISTS: 'Product with this slug already exists.',
    OUT_OF_STOCK: 'Product is out of stock.',
    INSUFFICIENT_STOCK: 'Requested quantity not available.',
    IMAGES_UPLOADED: 'Product images uploaded successfully.',
  },

  // Category
  category: {
    CREATED: 'Category created successfully.',
    UPDATED: 'Category updated successfully.',
    DELETED: 'Category deleted successfully.',
    FETCHED: 'Category fetched successfully.',
    LIST_FETCHED: 'Categories fetched successfully.',
    NOT_FOUND: 'Category not found.',
  },

  // Order
  order: {
    PLACED: 'Order placed successfully.',
    FETCHED: 'Order fetched successfully.',
    LIST_FETCHED: 'Orders fetched successfully.',
    CANCELLED: 'Order cancelled successfully.',
    RETURN_INITIATED: 'Return request initiated successfully.',
    STATUS_UPDATED: 'Order status updated successfully.',
    NOT_FOUND: 'Order not found.',
    CANNOT_CANCEL: 'Order cannot be cancelled at this stage.',
    RETURN_WINDOW_EXPIRED: 'Return window of 7 days has expired.',
  },

  // Cart
  cart: {
    FETCHED: 'Cart fetched successfully.',
    ITEM_ADDED: 'Item added to cart.',
    ITEM_UPDATED: 'Cart item updated.',
    ITEM_REMOVED: 'Item removed from cart.',
    CLEARED: 'Cart cleared successfully.',
    COUPON_APPLIED: 'Coupon applied successfully.',
    COUPON_REMOVED: 'Coupon removed successfully.',
  },

  // Coupon
  coupon: {
    CREATED: 'Coupon created successfully.',
    NOT_FOUND: 'Coupon not found or invalid.',
    EXPIRED: 'Coupon has expired.',
    USAGE_LIMIT: 'Coupon usage limit reached.',
    MIN_ORDER: 'Minimum order amount not met for this coupon.',
  },

  // Payment
  payment: {
    INITIATED: 'Payment initiated successfully.',
    VERIFIED: 'Payment verified successfully.',
    FAILED: 'Payment failed. Please try again.',
    REFUND_INITIATED: 'Refund initiated successfully.',
    HISTORY_FETCHED: 'Payment history fetched successfully.',
  },

  // Admin
  admin: {
    DASHBOARD_FETCHED: 'Dashboard data fetched successfully.',
    USER_BLOCKED: 'User blocked successfully.',
    USER_UNBLOCKED: 'User unblocked successfully.',
  },

  // General
  VALIDATION_ERROR: 'Validation failed.',
  NOT_FOUND: 'Resource not found.',
  INTERNAL_ERROR: 'Something went wrong. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  FORBIDDEN: 'Access denied.',
  TOO_MANY_REQUESTS: 'Too many requests. Please try again later.',
  ROUTE_NOT_FOUND: 'Route not found.',
};

module.exports = MESSAGES;
