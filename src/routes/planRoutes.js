const { Router } = require('express');
const { listPlansController } = require('../controllers/planController');

const router = Router();

router.get('/', listPlansController);

module.exports = router;
