# Sistema de Autenticação JWT

API REST simples com autenticação JWT desenvolvida em Node.js e Express.

## Funcionalidades

- Registro de usuários
- Login com geração de token JWT
- Rota protegida para visualizar perfil do usuário
- Validação de dados de entrada
- Criptografia de senhas com bcrypt

## Tecnologias Utilizadas

- Node.js
- Express.js
- JSON Web Token (JWT)
- bcryptjs
- express-validator

## Estrutura do Projeto

```
Autenticacao_JWT/
├── src/
│   ├── config/
│   │   └── jwt.config.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── controllers/
│   │   └── auth.controller.js
│   ├── routes/
│   │   └── auth.routes.js
│   ├── utils/
│   │   └── userStorage.js
│   └── server.js
├── data/
│   └── users.json
├── package.json
├── .env
└── README.md
```

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente no arquivo `.env`:
```
PORT=3000
JWT_SECRET=sua_chave_secreta_muito_segura
JWT_EXPIRES_IN=24h
```

3. Inicie o servidor:
```bash
npm start
```

Para desenvolvimento com auto-reload:
```bash
npm run dev
```

## Endpoints da API

### 1. Registrar Usuário
**POST** `/api/auth/register`

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "senha123",
  "name": "Nome do Usuário"
}
```

**Resposta de Sucesso (201):**
```json
{
  "message": "Usuário registrado com sucesso",
  "user": {
    "id": "1234567890",
    "email": "usuario@example.com",
    "name": "Nome do Usuário",
    "createdAt": "2026-04-25T17:35:18.563Z"
  }
}
```

### 2. Login
**POST** `/api/auth/login`

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "senha123"
}
```

**Resposta de Sucesso (200):**
```json
{
  "message": "Login realizado com sucesso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1234567890",
    "email": "usuario@example.com",
    "name": "Nome do Usuário"
  }
}
```

### 3. Obter Perfil (Rota Protegida)
**GET** `/api/auth/profile`

**Headers:**
```
Authorization: Bearer <seu_token_jwt>
```

**Resposta de Sucesso (200):**
```json
{
  "user": {
    "id": "1234567890",
    "email": "usuario@example.com",
    "name": "Nome do Usuário"
  }
}
```

## Exemplos de Uso com cURL

### Registrar novo usuário:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@example.com","password":"123456","name":"Teste User"}'
```

### Fazer login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@example.com","password":"123456"}'
```

### Acessar perfil (substitua TOKEN pelo token recebido no login):
```bash
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer TOKEN"
```

## Validações

### Registro:
- Email deve ser válido
- Senha deve ter no mínimo 6 caracteres
- Nome é obrigatório
- Email não pode estar duplicado

### Login:
- Email deve ser válido
- Senha é obrigatória
- Credenciais devem estar corretas

## Segurança

- Senhas são criptografadas com bcrypt (10 rounds)
- Tokens JWT expiram em 24 horas
- Senhas nunca são retornadas nas respostas da API
- Middleware de autenticação valida tokens em rotas protegidas

## Testando com Postman

1. Importe as requisições ou crie manualmente
2. Registre um usuário em `/api/auth/register`
3. Faça login em `/api/auth/login` e copie o token
4. Use o token no header `Authorization: Bearer <token>` para acessar `/api/auth/profile`

## Observações

- Este é um projeto educacional simples
- Os dados são armazenados em arquivo JSON (não recomendado para produção)
- Para produção, use um banco de dados real (MongoDB, PostgreSQL, etc.)
- Considere adicionar refresh tokens para maior segurança
