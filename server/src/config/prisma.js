const { PrismaClient } = require('@prisma/client')

// Single shared PrismaClient instance across the entire backend.
const prisma = new PrismaClient()

module.exports = prisma
