const db = require('../utils/db');

function getDashboardSummary(userId) {
  const totals = db
    .prepare(
      `SELECT
        COUNT(*) AS total_questions,
        SUM(CASE WHEN from_cache = 1 THEN 1 ELSE 0 END) AS cached_answers
       FROM question_history
       WHERE user_id = ?`
    )
    .get(userId);

  const recentHistory = db
    .prepare(
      `SELECT id, question_text, answer_text, audio_url, created_at
       FROM question_history
       WHERE user_id = ?
       ORDER BY datetime(created_at) DESC
       LIMIT 5`
    )
    .all(userId);

  const payments = db
    .prepare(
      `SELECT amount, currency, status, created_at
       FROM payments
       WHERE user_id = ?
       ORDER BY datetime(created_at) DESC
       LIMIT 5`
    )
    .all(userId);

  return {
    totals,
    recentHistory,
    payments,
  };
}

module.exports = { getDashboardSummary };
