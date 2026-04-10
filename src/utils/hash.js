const crypto = require('crypto');

function buildQuestionHash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

module.exports = { buildQuestionHash };
