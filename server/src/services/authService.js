const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const prisma = require('../config/prisma')
const config = require('../config/env')
const AppError = require('../utils/AppError')
const { userPublicSelect } = require('../utils/constants')

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  )
}

async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  })

  if (existing) {
    throw new AppError('An account with this email already exists', 409, [
      { field: 'email', message: 'Email is already registered' },
    ])
  }

  const passwordHash = await bcrypt.hash(password, 10)

  // Security rule: registration never accepts a role; always defaults to viewer.
  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'viewer',
    },
    select: userPublicSelect,
  })

  const token = signToken(user)
  return { user, token }
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  })

  if (!user) {
    throw new AppError('Invalid email or password', 401)
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash)
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401)
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }

  const token = signToken(safeUser)
  return { user: safeUser, token }
}

module.exports = {
  registerUser,
  loginUser,
}
