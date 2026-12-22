const config = require('./config/env')
const app = require('./app')
const prisma = require('./config/prisma')

let server

async function startServer() {
  if (!config.jwtSecret) {
    console.error('Failed to start server: JWT_SECRET must be set in server/.env.')
    process.exit(1)
  }

  try {
    await prisma.$connect()
    server = app.listen(config.port, () => {
      console.log(`IncidentDesk API listening on port ${config.port}`)
    })
  } catch (error) {
    console.error(
      'Failed to start server: could not connect to the database.',
      error.code ? `(code: ${error.code})` : ''
    )
    await prisma.$disconnect()
    process.exit(1)
  }
}

async function stopServer() {
  if (!server) {
    await prisma.$disconnect()
    process.exit(0)
  }

  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

process.on('SIGINT', stopServer)
process.on('SIGTERM', stopServer)

startServer()
