const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const config = require('../config');

/**
 * Generates a JWT token for an attendance session.
 * Expires in QR_TOKEN_EXPIRY seconds (default 120s / 2 minutes).
 *
 * @param {string} sessionId
 * @param {string} courseId
 * @returns {string} JWT token
 */
function generateSessionToken(sessionId, courseId) {
  return jwt.sign(
    { sessionId, courseId, type: 'attendance' },
    config.jwt.secret,
    { expiresIn: config.qr.tokenExpiry }
  );
}

/**
 * Converts a JWT token string into a base64-encoded PNG QR code image.
 *
 * @param {string} token
 * @returns {Promise<string>} base64 PNG data URL
 */
async function generateQRCode(token) {
  const dataUrl = await QRCode.toDataURL(token, {
    width: 300,
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  });
  return dataUrl;
}

/**
 * Verifies and decodes an attendance session JWT token.
 * Throws an error if the token is expired or invalid.
 *
 * @param {string} token
 * @returns {{ sessionId: string, courseId: string, type: string }}
 */
function verifySessionToken(token) {
  const decoded = jwt.verify(token, config.jwt.secret);
  if (decoded.type !== 'attendance') {
    throw new Error('Invalid token type');
  }
  return decoded;
}

module.exports = { generateSessionToken, generateQRCode, verifySessionToken };
