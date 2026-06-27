const crypto = require('crypto');

// Generate signed HMAC token tied to orderId (for email confirm links)
const generateConfirmToken = (orderId) => {
  const secret = process.env.ORDER_CONFIRM_SECRET || 'fallback-secret';
  const token = crypto.createHmac('sha256', secret).update(orderId.toString()).digest('hex');
  return token;
};

// Verify the token
const verifyConfirmToken = (orderId, token) => {
  const expected = generateConfirmToken(orderId);
  return crypto.timingSafeEqual(Buffer.from(token, 'hex'), Buffer.from(expected, 'hex'));
};

module.exports = { generateConfirmToken, verifyConfirmToken };
