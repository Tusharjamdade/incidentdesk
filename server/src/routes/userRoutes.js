const express = require('express')
const userController = require('../controllers/userController')
const { requireAuth, requireRole } = require('../middleware/auth')
const handleValidation = require('../middleware/validate')
const { updateUserRoleValidator } = require('../validators/userValidators')

const router = express.Router()

router.use(requireAuth)

router.get('/', requireRole('admin'), userController.listUsers)
router.get(
  '/assignees',
  requireRole('admin', 'engineer'),
  userController.listAssignees
)
router.patch(
  '/:id/role',
  requireRole('admin'),
  updateUserRoleValidator,
  handleValidation,
  userController.updateRole
)

module.exports = router
