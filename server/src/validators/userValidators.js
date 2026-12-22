const { body, param } = require('express-validator')
const { OBJECT_ID_REGEX, ROLES } = require('../utils/constants')

const updateUserRoleValidator = [
  param('id')
    .matches(OBJECT_ID_REGEX)
    .withMessage('Invalid user ID'),
  body('role')
    .isString()
    .withMessage('Role is required')
    .isIn(ROLES)
    .withMessage(`Role must be one of: ${ROLES.join(', ')}`),
]

module.exports = {
  updateUserRoleValidator,
}
