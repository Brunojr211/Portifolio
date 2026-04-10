const db = require('../utils/db');
const { freePlanName } = require('../config/env');

function createUser({ name, email, passwordHash, credits }) {
  const stmt = db.prepare(
    'INSERT INTO users (name, email, password_hash, credits, plan) VALUES (?, ?, ?, ?, ?)'
  );
  const result = stmt.run(name, email.toLowerCase(), passwordHash, credits, freePlanName);
  return findUserById(result.lastInsertRowid);
}

function findUserByEmail(email) {
  return db
    .prepare(
      'SELECT id, name, email, password_hash, credits, plan, stripe_customer_id, created_at FROM users WHERE email = ?'
    )
    .get(email.toLowerCase());
}

function findUserById(id) {
  return db
    .prepare('SELECT id, name, email, credits, plan, stripe_customer_id, created_at FROM users WHERE id = ?')
    .get(id);
}

function decrementCredits(userId) {
  const result = db
    .prepare('UPDATE users SET credits = credits - 1 WHERE id = ? AND credits > 0')
    .run(userId);
  return result.changes > 0;
}

function updateStripeCustomerId(userId, stripeCustomerId) {
  db.prepare('UPDATE users SET stripe_customer_id = ? WHERE id = ?').run(stripeCustomerId, userId);
}

function activateProPlan(userId, creditsToAdd, plan) {
  db.prepare('UPDATE users SET plan = ?, credits = credits + ? WHERE id = ?').run(plan, creditsToAdd, userId);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  decrementCredits,
  updateStripeCustomerId,
  activateProPlan,
};
