const path = require('path')
const dotenv = require('dotenv')

// Load server/.env unless tests already injected env vars (e.g. IncidentDesk_test).
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const config = {
  port: Number(process.env.PORT) || 4000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminName: process.env.ADMIN_NAME,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
}

module.exports = config
