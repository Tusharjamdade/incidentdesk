const express = require('express')
const cors = require('cors')
const config = require('./config/env')
const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const serviceRoutes = require('./routes/serviceRoutes')
const incidentRoutes = require('./routes/incidentRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler')
const { sendSuccess } = require('./utils/response')

const app = express()

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (curl, Supertest, server-to-server)
      // and strictly allow only the configured CLIENT_URL in browsers.
      if (!origin || origin === config.clientUrl) {
        return callback(null, true)
      }
      return callback(null, false)
    },
    credentials: true,
  })
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  return sendSuccess(res, { status: 'ok', service: 'IncidentDesk API' })
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/services', serviceRoutes)
app.use('/api/incidents', incidentRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

module.exports = app
