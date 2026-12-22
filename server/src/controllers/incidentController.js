const incidentService = require('../services/incidentService')
const { sendSuccess } = require('../utils/response')

async function listIncidents(req, res) {
  const { search, status, severity, service, page, limit } = req.query
  const data = await incidentService.listIncidents({
    search,
    status,
    severity,
    service,
    page: page ? Number(page) : 1,
    limit: limit ? Number(limit) : 10,
  })
  return sendSuccess(res, data, 200)
}

async function getIncident(req, res) {
  const incident = await incidentService.getIncidentById(req.params.id)
  return sendSuccess(res, { incident }, 200)
}

async function createIncident(req, res) {
  const { title, description, serviceId, severity, assigneeId } = req.body
  const incident = await incidentService.createIncident(
    { title, description, serviceId, severity, assigneeId },
    req.user
  )
  return sendSuccess(res, { incident }, 201)
}

async function updateIncident(req, res) {
  const {
    title,
    description,
    severity,
    assigneeId,
    postmortemCause,
    postmortemFix,
    postmortemPrevention,
  } = req.body

  const incident = await incidentService.updateIncident(
    req.params.id,
    {
      title,
      description,
      severity,
      assigneeId,
      postmortemCause,
      postmortemFix,
      postmortemPrevention,
    },
    req.user
  )
  return sendSuccess(res, { incident }, 200)
}

async function updateStatus(req, res) {
  const incident = await incidentService.updateIncidentStatus(
    req.params.id,
    req.body.status,
    req.user
  )
  return sendSuccess(res, { incident }, 200)
}

async function getTimeline(req, res) {
  const entries = await incidentService.getIncidentTimeline(req.params.id)
  return sendSuccess(res, { entries }, 200)
}

async function addComment(req, res) {
  const entry = await incidentService.addTimelineComment(
    req.params.id,
    req.body.message,
    req.user
  )
  return sendSuccess(res, { entry }, 201)
}

module.exports = {
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  updateStatus,
  getTimeline,
  addComment,
}
