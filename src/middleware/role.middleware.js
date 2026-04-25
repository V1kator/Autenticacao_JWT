// Middleware para verificar roles/permissões
const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }

    const userRole = req.user.role;

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        error: 'Acesso negado',
        message: `Você precisa ter uma das seguintes permissões: ${allowedRoles.join(', ')}`
      });
    }

    next();
  };
};

module.exports = checkRole;
