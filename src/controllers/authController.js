const { register, login } = require('../services/authService');

async function registerController(req, res, next) {
  try {
    const data = await register(req.body);
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
}

async function loginController(req, res, next) {
  try {
    const data = await login(req.body);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

module.exports = { registerController, loginController };
