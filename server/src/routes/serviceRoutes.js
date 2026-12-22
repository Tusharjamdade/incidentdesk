const express = require('express')
const serviceController = require('../controllers/serviceController')
const { requireAuth, requireRole } = require('../middleware/auth')
const handleValidation = require('../middleware/validate')
const {
  serviceIdValidator,
  createServiceValidator,
  updateServiceValidator,
} = require('../validators/serviceValidators')

const router = express.Router()

router.use(requireAuth)

router.get('/', serviceController.listServices)
router.post(
  '/',
  requireRole('admin'),
  createServiceValidator,
  handleValidation,
  serviceController.createService
)
router.patch(
  '/:id',
  requireRole('admin'),
  updateServiceValidator,
  handleValidation,
  serviceController.updateService
)
router.delete(
  '/:id',
  requireRole('admin'),
  serviceIdValidator,
  handleValidation,
  serviceController.deleteService
)

module.exports = router
