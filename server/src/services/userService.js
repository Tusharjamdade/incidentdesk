const prisma = require('../config/prisma')
const AppError = require('../utils/AppError')
const {
  ASSIGNABLE_ROLES,
  UNRESOLVED_STATUSES,
  userPublicSelect,
} = require('../utils/constants')

async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      ...userPublicSelect,
      _count: {
        select: {
          assignedIncidents: {
            where: {
              status: { in: UNRESOLVED_STATUSES },
            },
          },
        },
      },
    },
  })

  return users.map(({ _count, ...user }) => ({
    ...user,
    unresolvedAssignedCount: _count.assignedIncidents,
  }))
}

async function listAssignees() {
  return prisma.user.findMany({
    where: { role: { in: ASSIGNABLE_ROLES } },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  })
}

async function updateUserRole(targetUserId, newRole, actingAdminId) {
  if (targetUserId === actingAdminId) {
    throw new AppError('Admins cannot change their own role', 400)
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: userPublicSelect,
  })

  if (!targetUser) {
    throw new AppError('User not found', 404)
  }

  if (targetUser.role === newRole) {
    return targetUser
  }

  if (newRole === 'viewer') {
    const unresolvedCount = await prisma.incident.count({
      where: {
        assigneeId: targetUserId,
        status: { in: UNRESOLVED_STATUSES },
      },
    })

    if (unresolvedCount > 0) {
      throw new AppError(
        `Cannot demote user to viewer while they have ${unresolvedCount} unresolved assigned incident(s)`,
        409
      )
    }
  }

  return prisma.user.update({
    where: { id: targetUserId },
    data: { role: newRole },
    select: userPublicSelect,
  })
}

module.exports = {
  listUsers,
  listAssignees,
  updateUserRole,
}
