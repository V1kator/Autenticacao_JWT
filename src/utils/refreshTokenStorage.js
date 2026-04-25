const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const refreshTokensFilePath = path.join(__dirname, '../../data/refreshTokens.json');

// Ler todos os refresh tokens
const getAllRefreshTokens = () => {
  try {
    const data = fs.readFileSync(refreshTokensFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Salvar refresh tokens no arquivo
const saveRefreshTokens = (tokens) => {
  fs.writeFileSync(refreshTokensFilePath, JSON.stringify(tokens, null, 2));
};

// Gerar refresh token único
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Criar novo refresh token
const createRefreshToken = (userId) => {
  const tokens = getAllRefreshTokens();
  const refreshToken = generateRefreshToken();
  
  const newToken = {
    token: refreshToken,
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 dias
  };
  
  tokens.push(newToken);
  saveRefreshTokens(tokens);
  
  return refreshToken;
};

// Buscar refresh token
const findRefreshToken = (token) => {
  const tokens = getAllRefreshTokens();
  return tokens.find(t => t.token === token);
};

// Verificar se refresh token é válido
const isRefreshTokenValid = (token) => {
  const refreshToken = findRefreshToken(token);
  
  if (!refreshToken) {
    return false;
  }
  
  const now = new Date();
  const expiresAt = new Date(refreshToken.expiresAt);
  
  return now < expiresAt;
};

// Revogar refresh token
const revokeRefreshToken = (token) => {
  const tokens = getAllRefreshTokens();
  const filteredTokens = tokens.filter(t => t.token !== token);
  saveRefreshTokens(filteredTokens);
};

// Revogar todos os tokens de um usuário
const revokeAllUserTokens = (userId) => {
  const tokens = getAllRefreshTokens();
  const filteredTokens = tokens.filter(t => t.userId !== userId);
  saveRefreshTokens(filteredTokens);
};

// Limpar tokens expirados
const cleanExpiredTokens = () => {
  const tokens = getAllRefreshTokens();
  const now = new Date();
  const validTokens = tokens.filter(t => new Date(t.expiresAt) > now);
  saveRefreshTokens(validTokens);
};

module.exports = {
  createRefreshToken,
  findRefreshToken,
  isRefreshTokenValid,
  revokeRefreshToken,
  revokeAllUserTokens,
  cleanExpiredTokens
};
