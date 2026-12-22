const { body, param } = require('express-validator')
const { OBJECT_ID_REGEX } = require('../utils/constants')

const serviceIdValidator = [
  param('id').matches(OBJECT_ID_REGEX).withMessage('Invalid service ID'),
]

const createServiceValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Service name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be between 2 and 80 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Service description is required')
    .isLength({ min: 2, max: 500 })
    .withMessage('Service description must be between 2 and 500 characters'),
]

const updateServiceValidator = [
  ...serviceIdValidator,
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Service name cannot be empty')
    .isLength({ min: 2, max: 80 })
    .withMessage('Service name must be between 2 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Service description cannot be empty')
    .isLength({ min: 2, max: 500 })
    .withMessage('Service description must be between 2 and 500 characters'),
]

module.exports = {
  serviceIdValidator,
  createServiceValidator,
  updateServiceValidator,
}
