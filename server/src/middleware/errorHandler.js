const { Prisma } = require('@prisma/client')
const { sendError } = require('../utils/response')
const AppError = require('../utils/AppError')

function notFoundHandler(_req, res) {
  return sendError(res, 'Route not found', 404, [])
}

// Central error handler: maps AppError, malformed JSON, JWT, and Prisma errors.
function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.errors)
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 'Invalid JSON request body', 400, [])
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, 'Invalid or expired token', 401, [])
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(', ')
        : String(err.meta?.target || 'field')
      return sendError(
        res,
        `A record with this ${target} already exists`,
        409,
        [{ field: target, message: 'Must be unique' }]
      )
    }

    if (err.code === 'P2025') {
      return sendError(res, 'Requested record was not found', 404, [])
    }

    if (err.code === 'P2023') {
      return sendError(res, 'Invalid identifier format', 400, [])
    }

    if (err.code === 'P2003' || err.code === 'P2014') {
      return sendError(res, 'Operation conflicts with related records', 409, [])
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return sendError(res, 'Invalid database query or input', 400, [])
  }

  console.error('Unhandled error:', err.message)
  return sendError(res, 'Internal server error', 500, [])
}

module.exports = {
  notFoundHandler,
  errorHandler,
}
