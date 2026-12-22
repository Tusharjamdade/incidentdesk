const fs = require('fs')
const path = require('path')
const dotenv = require('dotenv')

const envPath = path.resolve(__dirname, '../.env')
const parsed = fs.existsSync(envPath)
  ? dotenv.parse(fs.readFileSync(envPath))
  : {}

const sourceUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || parsed.DATABASE_URL

if (!sourceUrl) {
  throw new Error('DATABASE_URL must be configured in server/.env to run tests')
}

// Always point Jest tests at the isolated IncidentDesk_test database.
const testUrl = sourceUrl.includes('/IncidentDesk_test')
  ? sourceUrl
  : sourceUrl.replace(/\/([^/?]+)(\?|$)/, '/IncidentDesk_test$2')

if (!testUrl.includes('/IncidentDesk_test')) {
  throw new Error('Refusing to run tests against a non-test database')
}

process.env.DATABASE_URL = testUrl
process.env.JWT_SECRET = process.env.JWT_SECRET || parsed.JWT_SECRET || 'test-jwt-secret-key'
process.env.CLIENT_URL = process.env.CLIENT_URL || parsed.CLIENT_URL || 'http://localhost:5173'
process.env.NODE_ENV = 'test'
