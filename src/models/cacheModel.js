const db = require('../utils/db');

function getCachedAnswer(questionHash) {
  return db
    .prepare('SELECT question_text, answer_text, audio_url FROM answer_cache WHERE question_hash = ?')
    .get(questionHash);
}

function setCachedAnswer({ questionHash, questionText, answerText, audioUrl }) {
  db.prepare(
    `INSERT INTO answer_cache (question_hash, question_text, answer_text, audio_url)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(question_hash)
     DO UPDATE SET question_text = excluded.question_text,
                   answer_text = excluded.answer_text,
                   audio_url = excluded.audio_url`
  ).run(questionHash, questionText, answerText, audioUrl);
}

module.exports = { getCachedAnswer, setCachedAnswer };
