const { Router } = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { userRateLimiter } = require('../middlewares/rateLimitMiddleware');
const { getHistoryController } = require('../controllers/historyController');

const router = Router();

router.get('/', authMiddleware, userRateLimiter, getHistoryController);

module.exports = router;
