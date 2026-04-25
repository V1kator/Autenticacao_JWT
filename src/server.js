require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/auth.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para parsear JSON
app.use(express.json());

// Ignorar requisições de favicon
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Rota de teste
app.get('/', (req, res) => {
  res.json({ message: 'API de Autenticação JWT - Funcionando!' });
});

// Rotas de autenticação
app.use('/api/auth', authRoutes);

// Middleware de erro global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Algo deu errado!' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
});
