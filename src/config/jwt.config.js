require('dotenv').config();

module.exports = {
  secret: process.env.JWT_SECRET || 'default_secret_key',
  accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d'
};
