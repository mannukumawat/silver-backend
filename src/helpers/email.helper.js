'use strict';

const nodemailer = require('nodemailer');
const { env } = require('../config/env.config');
const logger = require('../utils/logger');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  return transporter;
};

const sendEmail = async ({ to, subject, html, text = '' }) => {
  if (env.nodeEnv === 'test') {
    logger.debug(`[EMAIL SKIP in test] To: ${to}, Subject: ${subject}`);
    return { messageId: 'test-message-id' };
  }

  try {
    const info = await getTransporter().sendMail({
      from: env.smtp.from,
      to,
      subject,
      html,
      text,
    });
    logger.info(`Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error('Email send failed:', err);
    throw err;
  }
};

const sendVerificationEmail = (to, token) => {
  const link = `${env.clientUrl}/verify-email?token=${token}`;
  return sendEmail({
    to,
    subject: 'Verify Your Email - Silver Jewelry',
    html: `<h2>Welcome to Silver Jewelry!</h2><p>Click to verify: <a href="${link}">${link}</a></p><p>Link expires in 24 hours.</p>`,
  });
};

const sendPasswordResetEmail = (to, token) => {
  const link = `${env.clientUrl}/reset-password?token=${token}`;
  return sendEmail({
    to,
    subject: 'Password Reset - Silver Jewelry',
    html: `<h2>Password Reset Request</h2><p>Click to reset: <a href="${link}">${link}</a></p><p>Link expires in 1 hour. Ignore if not requested.</p>`,
  });
};

const sendOrderConfirmationEmail = (to, order) => {
  return sendEmail({
    to,
    subject: `Order Confirmed #${order.orderNumber} - Silver Jewelry`,
    html: `<h2>Order Confirmed!</h2><p>Your order <strong>${order.orderNumber}</strong> has been placed successfully.</p><p>Total: ₹${order.amounts.total}</p>`,
  });
};

module.exports = { sendEmail, sendVerificationEmail, sendPasswordResetEmail, sendOrderConfirmationEmail };
