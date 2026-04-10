const db = require('../utils/db');

function createPendingPayment({ userId, stripeSessionId }) {
  db.prepare(
    `INSERT INTO payments (user_id, stripe_session_id, status)
     VALUES (?, ?, 'pending')
     ON CONFLICT(stripe_session_id) DO NOTHING`
  ).run(userId, stripeSessionId);
}

function markPaymentAsPaid({ stripeSessionId, paymentIntent, amount, currency }) {
  db.prepare(
    `UPDATE payments
     SET status = 'paid', stripe_payment_intent = ?, amount = ?, currency = ?
     WHERE stripe_session_id = ?`
  ).run(paymentIntent, amount, currency, stripeSessionId);
}

module.exports = { createPendingPayment, markPaymentAsPaid };
