const { Router } = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { userRateLimiter } = require('../middlewares/rateLimitMiddleware');
const {
  createCheckoutController,
  getBillingStatusController,
} = require('../controllers/billingController');

const router = Router();

router.get('/status', authMiddleware, userRateLimiter, getBillingStatusController);
router.post('/checkout', authMiddleware, userRateLimiter, createCheckoutController);

module.exports = router;
