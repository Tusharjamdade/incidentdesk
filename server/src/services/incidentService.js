const prisma = require('../config/prisma')
const AppError = require('../utils/AppError')
const {
  ASSIGNABLE_ROLES,
  serviceSummarySelect,
  userSummarySelect,
} = require('../utils/constants')
const {
  calculateResponseDueAt,
  formatIncident,
  hasCompletePostmortem,
  isValidStatusTransition,
} = require('../utils/incidentHelpers')

const incidentInclude = {
  service: { select: serviceSummarySelect },
  createdBy: { select: userSummarySelect },
  assignee: { select: userSummarySelect },
}

async function validateAssignableUser(assigneeId, tx = prisma) {
  if (!assigneeId) return null

  const assignee = await tx.user.findUnique({
    where: { id: assigneeId },
    select: userSummarySelect,
  })

  if (!assignee) {
    throw new AppError('Assignee user not found', 404, [
      { field: 'assigneeId', message: 'User does not exist' },
    ])
  }

  if (!ASSIGNABLE_ROLES.includes(assignee.role)) {
    throw new AppError(
      'Assignee must be an engineer or admin',
      400,
      [{ field: 'assigneeId', message: 'Viewers cannot be assigned incidents' }]
    )
  }

  return assignee
}

async function listIncidents({
  search,
  status,
  severity,
  service,
  page = 1,
  limit = 10,
}) {
  const where = {}

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (status) where.status = status
  if (severity) where.severity = severity
  if (service) where.serviceId = service

  const skip = (page - 1) * limit

  const [total, items] = await Promise.all([
    prisma.incident.count({ where }),
    prisma.incident.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: incidentInclude,
    }),
  ])

  const now = new Date()
  return {
    items: items.map((item) => formatIncident(item, now)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

async function getIncidentById(id) {
  const incident = await prisma.incident.findUnique({
    where: { id },
    include: incidentInclude,
  })

  if (!incident) {
    throw new AppError('Incident not found', 404)
  }

  return formatIncident(incident)
}

async function createIncident(payload, actor) {
  const { title, description, serviceId, severity, assigneeId } = payload

  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    select: serviceSummarySelect,
  })

  if (!service) {
    throw new AppError('Selected service does not exist', 404, [
      { field: 'serviceId', message: 'Service not found' },
    ])
  }

  const normalizedAssigneeId = assigneeId || null
  const assignee = await validateAssignableUser(normalizedAssigneeId)

  const createdAt = new Date()
  const responseDueAt = calculateResponseDueAt(createdAt, severity)

  // Write the incident and its initial timeline entry in one Prisma transaction.
  const incident = await prisma.$transaction(async (tx) => {
    const created = await tx.incident.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        serviceId,
        severity,
        status: 'Open',
        createdById: actor.id,
        assigneeId: normalizedAssigneeId,
        responseDueAt,
        createdAt,
      },
      include: incidentInclude,
    })

    const initialMessage = assignee
      ? `Incident created (${severity}) for ${service.name} and assigned to ${assignee.name}`
      : `Incident created (${severity}) for ${service.name}`

    await tx.timelineEntry.create({
      data: {
        incidentId: created.id,
        actorId: actor.id,
        type: 'created',
        message: initialMessage,
      },
    })

    return created
  })

  return formatIncident(incident)
}

async function updateIncident(id, payload, actor) {
  const existing = await prisma.incident.findUnique({
    where: { id },
    include: { assignee: { select: userSummarySelect } },
  })

  if (!existing) {
    throw new AppError('Incident not found', 404)
  }

  if (existing.status === 'Closed') {
    throw new AppError('Closed incidents are read only', 409)
  }

  const postmortemFields = [
    'postmortemCause',
    'postmortemFix',
    'postmortemPrevention',
  ]
  const hasPostmortemUpdate = postmortemFields.some(
    (field) => payload[field] !== undefined
  )

  if (hasPostmortemUpdate && existing.status !== 'Resolved') {
    throw new AppError(
      'Postmortem can only be edited when the incident status is Resolved',
      400
    )
  }

  const updateData = {}
  const timelineEntries = []

  if (payload.title !== undefined) {
    updateData.title = payload.title.trim()
  }

  if (payload.description !== undefined) {
    updateData.description = payload.description.trim()
  }

  if (
    payload.severity !== undefined &&
    payload.severity !== existing.severity
  ) {
    updateData.severity = payload.severity
    updateData.responseDueAt = calculateResponseDueAt(
      existing.createdAt,
      payload.severity
    )
    timelineEntries.push({
      type: 'severity',
      message: `Severity changed from ${existing.severity} to ${payload.severity}`,
    })
  }

  if (payload.assigneeId !== undefined) {
    const nextAssigneeId =
      payload.assigneeId === '' ? null : payload.assigneeId

    if (nextAssigneeId !== existing.assigneeId) {
      const nextAssignee = await validateAssignableUser(nextAssigneeId)
      updateData.assigneeId = nextAssigneeId

      const previousLabel = existing.assignee?.name || 'Unassigned'
      const nextLabel = nextAssignee?.name || 'Unassigned'

      timelineEntries.push({
        type: 'assignee',
        message: `Assignee changed from ${previousLabel} to ${nextLabel}`,
      })
    }
  }

  for (const field of postmortemFields) {
    if (payload[field] !== undefined) {
      updateData[field] =
        payload[field] === null ? null : String(payload[field]).trim()
    }
  }

  if (Object.keys(updateData).length === 0) {
    return formatIncident(
      await prisma.incident.findUnique({
        where: { id },
        include: incidentInclude,
      })
    )
  }

  // Write the incident update and any generated timeline entries in one transaction.
  const updated = await prisma.$transaction(async (tx) => {
    const record = await tx.incident.update({
      where: { id },
      data: updateData,
      include: incidentInclude,
    })

    for (const entry of timelineEntries) {
      await tx.timelineEntry.create({
        data: {
          incidentId: id,
          actorId: actor.id,
          type: entry.type,
          message: entry.message,
        },
      })
    }

    return record
  })

  return formatIncident(updated)
}

async function updateIncidentStatus(id, nextStatus, actor) {
  const existing = await prisma.incident.findUnique({ where: { id } })

  if (!existing) {
    throw new AppError('Incident not found', 404)
  }

  if (existing.status === 'Closed') {
    throw new AppError('Closed incidents are read only', 409)
  }

  if (!isValidStatusTransition(existing.status, nextStatus)) {
    throw new AppError(
      `Invalid status transition from ${existing.status} to ${nextStatus}`,
      400
    )
  }

  if (nextStatus === 'Closed' && !hasCompletePostmortem(existing)) {
    throw new AppError(
      'All three postmortem fields (root cause, fix, and prevention) are required before closing an incident',
      400
    )
  }

  const updateData = { status: nextStatus }
  if (nextStatus === 'Resolved') {
    updateData.resolvedAt = new Date()
  }

  // Write status change and timeline entry atomically.
  const updated = await prisma.$transaction(async (tx) => {
    const record = await tx.incident.update({
      where: { id },
      data: updateData,
      include: incidentInclude,
    })

    await tx.timelineEntry.create({
      data: {
        incidentId: id,
        actorId: actor.id,
        type: 'status',
        message: `Status changed from ${existing.status} to ${nextStatus}`,
      },
    })

    return record
  })

  return formatIncident(updated)
}

async function getIncidentTimeline(id) {
  const exists = await prisma.incident.findUnique({
    where: { id },
    select: { id: true },
  })

  if (!exists) {
    throw new AppError('Incident not found', 404)
  }

  return prisma.timelineEntry.findMany({
    where: { incidentId: id },
    orderBy: { createdAt: 'asc' },
    include: {
      actor: { select: userSummarySelect },
    },
  })
}

async function addTimelineComment(id, message, actor) {
  const incident = await prisma.incident.findUnique({
    where: { id },
    select: { id: true, status: true },
  })

  if (!incident) {
    throw new AppError('Incident not found', 404)
  }

  if (incident.status === 'Closed') {
    throw new AppError(
      'Closed incidents are read only; comments cannot be added',
      409
    )
  }

  return prisma.$transaction(async (tx) => {
    return tx.timelineEntry.create({
      data: {
        incidentId: id,
        actorId: actor.id,
        type: 'comment',
        message: message.trim(),
      },
      include: {
        actor: { select: userSummarySelect },
      },
    })
  })
}

module.exports = {
  listIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  updateIncidentStatus,
  getIncidentTimeline,
  addTimelineComment,
}
