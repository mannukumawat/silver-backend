'use strict';

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const titleCase = (str) => {
  return str.replace(/\w\S*/g, (word) => capitalize(word));
};

const truncate = (str, maxLength = 100, suffix = '...') => {
  if (!str || str.length <= maxLength) return str;
  return str.substring(0, maxLength - suffix.length) + suffix;
};

const maskEmail = (email) => {
  const [user, domain] = email.split('@');
  return `${user.charAt(0)}${'*'.repeat(user.length - 2)}${user.charAt(user.length - 1)}@${domain}`;
};

const maskPhone = (phone) => {
  return phone.replace(/(\d{3})\d{4}(\d{3})/, '$1****$2');
};

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SLV-${timestamp}-${random}`;
};

module.exports = { slugify, capitalize, titleCase, truncate, maskEmail, maskPhone, generateOrderNumber };
