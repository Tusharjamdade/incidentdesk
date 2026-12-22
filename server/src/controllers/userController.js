const userService = require('../services/userService')
const { sendSuccess } = require('../utils/response')

async function listUsers(_req, res) {
  const users = await userService.listUsers()
  return sendSuccess(res, { users }, 200)
}

async function listAssignees(_req, res) {
  const assignees = await userService.listAssignees()
  return sendSuccess(res, { assignees }, 200)
}

async function updateRole(req, res) {
  const user = await userService.updateUserRole(
    req.params.id,
    req.body.role,
    req.user.id
  )
  return sendSuccess(res, { user }, 200)
}

module.exports = {
  listUsers,
  listAssignees,
  updateRole,
}
