const { Router } = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { userRateLimiter } = require('../middlewares/rateLimitMiddleware');
const { createCheckoutController } = require('../controllers/billingController');

const router = Router();

router.post('/checkout', authMiddleware, userRateLimiter, createCheckoutController);

module.exports = router;
