const fs = require('fs');
const path = require('path');

const usersFilePath = path.join(__dirname, '../../data/users.json');

// Ler todos os usuários
const getAllUsers = () => {
  try {
    const data = fs.readFileSync(usersFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Salvar usuários no arquivo
const saveUsers = (users) => {
  fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
};

// Buscar usuário por email
const getUserByEmail = (email) => {
  const users = getAllUsers();
  return users.find(user => user.email === email);
};

// Buscar usuário por ID
const getUserById = (id) => {
  const users = getAllUsers();
  return users.find(user => user.id === id);
};

// Criar novo usuário
const createUser = (userData) => {
  const users = getAllUsers();
  const newUser = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    ...userData,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsers(users);
  return newUser;
};

module.exports = {
  getAllUsers,
  getUserByEmail,
  getUserById,
  createUser
};
