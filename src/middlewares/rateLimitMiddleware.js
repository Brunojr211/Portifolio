const rateLimit = require('express-rate-limit');

const userRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user ? `user-${req.user.id}` : req.ip),
  message: { error: 'Limite de requisições excedido. Tente novamente em alguns minutos.' },
});

module.exports = { userRateLimiter };
