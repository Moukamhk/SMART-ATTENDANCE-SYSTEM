require('dotenv').config();

const required = [
  'DATABASE_URL',
  'JWT_SECRET',
  'PORT',
];

const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',

  database: {
    url: process.env.DATABASE_URL,
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  qr: {
    tokenExpiry: parseInt(process.env.QR_TOKEN_EXPIRY, 10) || 120,
    refreshInterval: parseInt(process.env.QR_REFRESH_INTERVAL, 10) || 90,
  },

  gps: {
    radiusMeters: parseInt(process.env.GPS_RADIUS_METERS, 10) || 50,
  },

  university: {
    name: process.env.UNIVERSITY_NAME || 'CHITECHMA UNIVERSITY',
    location: process.env.UNIVERSITY_LOCATION || 'Buea, Cameroon',
  },
};

module.exports = config;
