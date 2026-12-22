const dashboardService = require('../services/dashboardService')
const { sendSuccess } = require('../utils/response')

async function getDashboard(_req, res) {
  const data = await dashboardService.getDashboardStats()
  return sendSuccess(res, data, 200)
}

module.exports = {
  getDashboard,
}
