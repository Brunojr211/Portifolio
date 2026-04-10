const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { jwtSecret, defaultCredits } = require('../config/env');
const { createUser, findUserByEmail } = require('../models/userModel');

async function register({ name, email, password }) {
  const existing = findUserByEmail(email);
  if (existing) {
    const err = new Error('E-mail já cadastrado');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = createUser({ name, email, passwordHash, credits: defaultCredits });

  return issueToken(user);
}

async function login({ email, password }) {
  const user = findUserByEmail(email);
  if (!user) {
    const err = new Error('Credenciais inválidas');
    err.status = 401;
    throw err;
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    const err = new Error('Credenciais inválidas');
    err.status = 401;
    throw err;
  }

  return issueToken(user);
}

function issueToken(user) {
  const payload = { sub: user.id, email: user.email };
  const token = jwt.sign(payload, jwtSecret, { expiresIn: '7d' });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      credits: user.credits,
      plan: user.plan,
    },
  };
}

module.exports = { register, login };
