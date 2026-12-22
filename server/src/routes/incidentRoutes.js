const express = require('express')
const incidentController = require('../controllers/incidentController')
const { requireAuth, requireRole } = require('../middleware/auth')
const handleValidation = require('../middleware/validate')
const {
  incidentIdValidator,
  listIncidentsValidator,
  createIncidentValidator,
  updateIncidentValidator,
  updateStatusValidator,
  addCommentValidator,
} = require('../validators/incidentValidators')

const router = express.Router()

router.use(requireAuth)

router.get(
  '/',
  listIncidentsValidator,
  handleValidation,
  incidentController.listIncidents
)
router.post(
  '/',
  requireRole('admin', 'engineer'),
  createIncidentValidator,
  handleValidation,
  incidentController.createIncident
)
router.get(
  '/:id',
  incidentIdValidator,
  handleValidation,
  incidentController.getIncident
)
router.patch(
  '/:id',
  requireRole('admin', 'engineer'),
  updateIncidentValidator,
  handleValidation,
  incidentController.updateIncident
)
router.patch(
  '/:id/status',
  requireRole('admin', 'engineer'),
  updateStatusValidator,
  handleValidation,
  incidentController.updateStatus
)
router.get(
  '/:id/timeline',
  incidentIdValidator,
  handleValidation,
  incidentController.getTimeline
)
router.post(
  '/:id/timeline',
  requireRole('admin', 'engineer'),
  addCommentValidator,
  handleValidation,
  incidentController.addComment
)

module.exports = router
