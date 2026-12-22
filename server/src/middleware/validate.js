const { validationResult } = require('express-validator')
const AppError = require('../utils/AppError')

function handleValidation(req, _res, next) {
  const result = validationResult(req)
  if (!result.isEmpty()) {
    const errors = result.array({ onlyFirstError: true }).map((err) => ({
      field: err.path || err.param || 'request',
      message: err.msg,
    }))
    return next(new AppError('Validation failed', 400, errors))
  }
  return next()
}

module.exports = handleValidation
