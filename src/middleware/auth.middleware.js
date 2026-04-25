const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt.config');
const { getUserById } = require('../utils/userStorage');

const authMiddleware = (req, res, next) => {
  try {
    // Extrair token do header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    // Formato esperado: "Bearer <token>"
    const parts = authHeader.split(' ');
    
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ error: 'Formato de token inválido' });
    }

    const token = parts[1];

    // Verificar e decodificar token
    jwt.verify(token, jwtConfig.secret, (err, decoded) => {
      if (err) {
        return res.status(401).json({ error: 'Token inválido ou expirado' });
      }

      // Buscar usuário
      const user = getUserById(decoded.userId);
      
      if (!user) {
        return res.status(401).json({ error: 'Usuário não encontrado' });
      }

      // Adicionar dados do usuário ao request
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      };

      next();
    });
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao processar autenticação' });
  }
};

module.exports = authMiddleware;
