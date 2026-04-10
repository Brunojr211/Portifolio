const { Router } = require('express');
const multer = require('multer');
const authMiddleware = require('../middlewares/authMiddleware');
const { userRateLimiter } = require('../middlewares/rateLimitMiddleware');
const { uploadQuestionController } = require('../controllers/questionController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Apenas imagens são permitidas'));
    }
    return cb(null, true);
  },
});

const router = Router();

router.post('/upload', authMiddleware, userRateLimiter, upload.single('image'), uploadQuestionController);

module.exports = router;
