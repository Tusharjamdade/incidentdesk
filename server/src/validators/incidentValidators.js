const { body, param, query } = require('express-validator')
const {
  OBJECT_ID_REGEX,
  SEVERITIES,
  STATUS_FLOW,
} = require('../utils/constants')

const incidentIdValidator = [
  param('id').matches(OBJECT_ID_REGEX).withMessage('Invalid incident ID'),
]

const listIncidentsValidator = [
  query('search').optional().isString().trim().isLength({ max: 100 }),
  query('status')
    .optional()
    .isIn(STATUS_FLOW)
    .withMessage(`Status must be one of: ${STATUS_FLOW.join(', ')}`),
  query('severity')
    .optional()
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`),
  query('service')
    .optional()
    .matches(OBJECT_ID_REGEX)
    .withMessage('Invalid service ID filter'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
]

const createIncidentValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 150 })
    .withMessage('Title must be between 3 and 150 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Description must be between 5 and 2000 characters'),
  body('serviceId')
    .notEmpty()
    .withMessage('Service is required')
    .matches(OBJECT_ID_REGEX)
    .withMessage('Invalid service ID'),
  body('severity')
    .notEmpty()
    .withMessage('Severity is required')
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`),
  body('assigneeId')
    .optional({ nullable: true, values: 'falsy' })
    .matches(OBJECT_ID_REGEX)
    .withMessage('Invalid assignee ID'),
]

const updateIncidentValidator = [
  ...incidentIdValidator,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ min: 3, max: 150 })
    .withMessage('Title must be between 3 and 150 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Description must be between 5 and 2000 characters'),
  body('severity')
    .optional()
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}`),
  body('assigneeId')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || value === '') return true
      return OBJECT_ID_REGEX.test(value)
    })
    .withMessage('Invalid assignee ID'),
  body('postmortemCause')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Root cause must be 2000 characters or fewer'),
  body('postmortemFix')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Fix applied must be 2000 characters or fewer'),
  body('postmortemPrevention')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Prevention steps must be 2000 characters or fewer'),
]

const updateStatusValidator = [
  ...incidentIdValidator,
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(STATUS_FLOW)
    .withMessage(`Status must be one of: ${STATUS_FLOW.join(', ')}`),
]

const addCommentValidator = [
  ...incidentIdValidator,
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Comment message is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Comment must be between 1 and 2000 characters'),
]

module.exports = {
  incidentIdValidator,
  listIncidentsValidator,
  createIncidentValidator,
  updateIncidentValidator,
  updateStatusValidator,
  addCommentValidator,
}
