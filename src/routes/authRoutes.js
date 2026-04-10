const { Router } = require('express');
const { registerController, loginController } = require('../controllers/authController');
const { validateAuthPayload } = require('../middlewares/validateMiddleware');

const router = Router();

router.post('/register', validateAuthPayload, registerController);
router.post('/login', validateAuthPayload, loginController);

module.exports = router;
