const jwt = require('jsonwebtoken')
const prisma = require('../config/prisma')
const config = require('../config/env')
const AppError = require('../utils/AppError')
const { OBJECT_ID_REGEX, userPublicSelect } = require('../utils/constants')

async function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization || ''
  const [scheme, token] = authHeader.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Authentication required', 401))
  }

  let payload
  try {
    payload = jwt.verify(token, config.jwtSecret)
  } catch {
    return next(new AppError('Invalid or expired token', 401))
  }

  if (!payload || typeof payload.sub !== 'string' || !OBJECT_ID_REGEX.test(payload.sub)) {
    return next(new AppError('Invalid token payload', 401))
  }

  // Always load the current user from the database so role changes take effect immediately.
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: userPublicSelect,
  })

  if (!user) {
    return next(new AppError('User account no longer exists', 401))
  }

  req.user = user
  return next()
}

function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401))
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      )
    }
    return next()
  }
}

module.exports = {
  requireAuth,
  requireRole,
}
