const db = require('../utils/db');

function saveHistory(entry) {
  const stmt = db.prepare(`
    INSERT INTO question_history
    (user_id, question_hash, image_path, question_text, answer_text, audio_url, from_cache)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    entry.userId,
    entry.questionHash,
    entry.imagePath,
    entry.questionText,
    entry.answerText,
    entry.audioUrl,
    entry.fromCache ? 1 : 0
  );
}

function listHistoryByUser(userId) {
  return db
    .prepare(
      `SELECT id, image_path, question_text, answer_text, audio_url, from_cache, created_at
       FROM question_history
       WHERE user_id = ?
       ORDER BY datetime(created_at) DESC`
    )
    .all(userId);
}

module.exports = { saveHistory, listHistoryByUser };
