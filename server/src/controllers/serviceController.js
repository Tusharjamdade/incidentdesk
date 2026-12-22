const serviceService = require('../services/serviceService')
const { sendSuccess } = require('../utils/response')

async function listServices(_req, res) {
  const services = await serviceService.listServices()
  return sendSuccess(res, { services }, 200)
}

async function createService(req, res) {
  const { name, description } = req.body
  const service = await serviceService.createService({ name, description })
  return sendSuccess(res, { service }, 201)
}

async function updateService(req, res) {
  const { name, description } = req.body
  const service = await serviceService.updateService(req.params.id, {
    name,
    description,
  })
  return sendSuccess(res, { service }, 200)
}

async function deleteService(req, res) {
  const deleted = await serviceService.deleteService(req.params.id)
  return sendSuccess(res, { deleted }, 200)
}

module.exports = {
  listServices,
  createService,
  updateService,
  deleteService,
}
