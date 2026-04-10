const { listPlans } = require('../services/planService');

function listPlansController(req, res, next) {
  try {
    res.status(200).json({ plans: listPlans() });
  } catch (error) {
    next(error);
  }
}

module.exports = { listPlansController };
