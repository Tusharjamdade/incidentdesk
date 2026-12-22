const prisma = require('../config/prisma')
const {
  UNRESOLVED_STATUSES,
  serviceSummarySelect,
  userSummarySelect,
} = require('../utils/constants')
const {
  formatIncident,
  formatServiceWithHealth,
  isIncidentOverdue,
} = require('../utils/incidentHelpers')

async function getDashboardStats() {
  const now = new Date()

  const [services, incidents, recentIncidents] = await Promise.all([
    prisma.service.findMany({
      orderBy: { name: 'asc' },
      include: {
        incidents: {
          select: {
            id: true,
            severity: true,
            status: true,
          },
        },
      },
    }),
    prisma.incident.findMany({
      select: {
        id: true,
        severity: true,
        status: true,
        createdAt: true,
        responseDueAt: true,
        resolvedAt: true,
      },
    }),
    prisma.incident.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        service: { select: serviceSummarySelect },
        createdBy: { select: userSummarySelect },
        assignee: { select: userSummarySelect },
      },
    }),
  ])

  const unresolvedBySeverity = {
    SEV1: 0,
    SEV2: 0,
    SEV3: 0,
  }

  let totalUnresolved = 0
  let overdueCount = 0
  let totalResolveMinutes = 0
  let resolvedCount = 0

  for (const incident of incidents) {
    if (UNRESOLVED_STATUSES.includes(incident.status)) {
      totalUnresolved += 1
      unresolvedBySeverity[incident.severity] =
        (unresolvedBySeverity[incident.severity] || 0) + 1
    }

    if (isIncidentOverdue(incident, now)) {
      overdueCount += 1
    }

    if (incident.resolvedAt) {
      const diffMs =
        new Date(incident.resolvedAt).getTime() -
        new Date(incident.createdAt).getTime()
      if (diffMs >= 0) {
        totalResolveMinutes += diffMs / 60000
        resolvedCount += 1
      }
    }
  }

  const averageResolutionMinutes =
    resolvedCount > 0
      ? Number((totalResolveMinutes / resolvedCount).toFixed(1))
      : null

  const serviceHealth = services.map((service) =>
    formatServiceWithHealth(service, service.incidents)
  )

  return {
    unresolvedBySeverity,
    totalUnresolved,
    overdueCount,
    averageResolutionMinutes,
    resolvedCount,
    totalServices: services.length,
    services: serviceHealth,
    recentIncidents: recentIncidents.map((item) => formatIncident(item, now)),
  }
}

module.exports = {
  getDashboardStats,
}
