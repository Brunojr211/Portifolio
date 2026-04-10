const { Router } = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { userRateLimiter } = require('../middlewares/rateLimitMiddleware');
const { getDashboardController } = require('../controllers/dashboardController');

const router = Router();

router.get('/summary', authMiddleware, userRateLimiter, getDashboardController);

module.exports = router;
