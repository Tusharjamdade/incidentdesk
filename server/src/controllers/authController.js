const authService = require('../services/authService')
const { sendSuccess } = require('../utils/response')

async function register(req, res) {
  // Explicitly pick allowed fields only; never accept role from request body.
  const { name, email, password } = req.body
  const data = await authService.registerUser({ name, email, password })
  return sendSuccess(res, data, 201)
}

async function login(req, res) {
  const { email, password } = req.body
  const data = await authService.loginUser({ email, password })
  return sendSuccess(res, data, 200)
}

async function me(req, res) {
  return sendSuccess(res, { user: req.user }, 200)
}

module.exports = {
  register,
  login,
  me,
}
