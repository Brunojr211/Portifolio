const { findUserById } = require('../models/userModel');
const { getDashboardSummary } = require('../models/dashboardModel');

function getDashboardController(req, res, next) {
  try {
    const user = findUserById(req.user.id);
    const summary = getDashboardSummary(req.user.id);

    res.status(200).json({
      user,
      totals: summary.totals,
      recentHistory: summary.recentHistory,
      recentPayments: summary.payments,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboardController };
