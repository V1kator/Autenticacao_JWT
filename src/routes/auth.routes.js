const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const checkRole = require('../middleware/role.middleware');

const router = express.Router();

// Validações para registro
const registerValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres'),
  body('name').notEmpty().withMessage('Nome é obrigatório')
];

// Validações para login
const loginValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').notEmpty().withMessage('Senha é obrigatória')
];

// Rotas públicas
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

// Rotas protegidas (requerem autenticação)
router.get('/profile', authMiddleware, authController.getProfile);

// Rotas protegidas por role
router.get('/usuarios', authMiddleware, checkRole('admin', 'moderador'), (req, res) => {
  res.json({
    message: 'Lista de usuários (apenas admin e moderador)',
    users: [
      { id: 1, name: 'João Silva', email: 'joao@example.com', role: 'usuario' },
      { id: 2, name: 'Maria Santos', email: 'maria@example.com', role: 'moderador' },
      { id: 3, name: 'Admin User', email: 'admin@example.com', role: 'admin' }
    ]
  });
});

router.post('/dados', authMiddleware, checkRole('admin', 'moderador', 'usuario'), (req, res) => {
  res.json({
    message: 'Dados enviados com sucesso',
    userRole: req.user.role,
    data: req.body
  });
});

router.delete('/usuarios/:id', authMiddleware, checkRole('admin'), (req, res) => {
  res.json({
    message: 'Usuário deletado com sucesso (apenas admin)',
    deletedUserId: req.params.id
  });
});

module.exports = router;
