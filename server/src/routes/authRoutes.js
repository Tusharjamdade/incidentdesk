const express = require('express')
const authController = require('../controllers/authController')
const { requireAuth } = require('../middleware/auth')
const handleValidation = require('../middleware/validate')
const {
  registerValidator,
  loginValidator,
} = require('../validators/authValidators')

const router = express.Router()

router.post('/register', registerValidator, handleValidation, authController.register)
router.post('/login', loginValidator, handleValidation, authController.login)
router.get('/me', requireAuth, authController.me)

module.exports = router
