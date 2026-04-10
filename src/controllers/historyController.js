const { listHistoryByUser } = require('../models/historyModel');

function getHistoryController(req, res, next) {
  try {
    const history = listHistoryByUser(req.user.id);
    res.status(200).json({ history });
  } catch (error) {
    next(error);
  }
}

module.exports = { getHistoryController };
