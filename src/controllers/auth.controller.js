const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { getUserByEmail, createUser, getUserById } = require('../utils/userStorage');
const jwtConfig = require('../config/jwt.config');
const { 
  createRefreshToken, 
  isRefreshTokenValid, 
  findRefreshToken,
  revokeRefreshToken,
  revokeAllUserTokens 
} = require('../utils/refreshTokenStorage');

// Registrar novo usuário
const register = async (req, res) => {
  try {
    // Validar entrada
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, role } = req.body;

    // Verificar se usuário já existe
    const existingUser = getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário (role padrão: 'usuario')
    const newUser = createUser({
      email,
      password: hashedPassword,
      name,
      role: role || 'usuario'
    });

    // Remover senha da resposta
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      message: 'Usuário registrado com sucesso',
      user: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
};

// Login
const login = async (req, res) => {
  try {
    // Validar entrada
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Buscar usuário
    const user = getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Gerar Access Token JWT (curta duração)
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.accessTokenExpiresIn }
    );

    // Gerar Refresh Token (longa duração)
    const refreshToken = createRefreshToken(user.id);

    // Remover senha da resposta
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: 'Login realizado com sucesso',
      accessToken,
      refreshToken,
      user: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao realizar login' });
  }
};

// Obter perfil do usuário autenticado
const getProfile = (req, res) => {
  try {
    // req.user já foi preenchido pelo middleware de autenticação
    res.json({
      user: req.user
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao obter perfil' });
  }
};

// Renovar access token usando refresh token
const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token não fornecido' });
    }

    // Verificar se refresh token é válido
    if (!isRefreshTokenValid(refreshToken)) {
      return res.status(401).json({ error: 'Refresh token inválido ou expirado' });
    }

    // Buscar refresh token
    const tokenData = findRefreshToken(refreshToken);
    
    // Buscar usuário
    const user = getUserById(tokenData.userId);
    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    // Revogar refresh token antigo (rotativo)
    revokeRefreshToken(refreshToken);

    // Gerar novo Access Token
    const newAccessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      jwtConfig.secret,
      { expiresIn: jwtConfig.accessTokenExpiresIn }
    );

    // Gerar novo Refresh Token
    const newRefreshToken = createRefreshToken(user.id);

    res.json({
      message: 'Token renovado com sucesso',
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao renovar token' });
  }
};

// Logout - revogar refresh token
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token não fornecido' });
    }

    // Revogar refresh token
    revokeRefreshToken(refreshToken);

    res.json({ message: 'Logout realizado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao realizar logout' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  refresh,
  logout
};
