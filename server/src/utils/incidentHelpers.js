const {
  NEXT_STATUS,
  RESPONSE_SLA_MINUTES,
  UNRESOLVED_STATUSES,
} = require('./constants')

function calculateResponseDueAt(createdAt, severity) {
  const minutes = RESPONSE_SLA_MINUTES[severity]
  if (!minutes) {
    throw new Error(`Unsupported severity: ${severity}`)
  }
  const baseTime = new Date(createdAt).getTime()
  return new Date(baseTime + minutes * 60 * 1000)
}

function isIncidentOverdue(incident, now = new Date()) {
  if (!incident || incident.status !== 'Open') return false
  return new Date(incident.responseDueAt).getTime() < now.getTime()
}

function isValidStatusTransition(currentStatus, nextStatus) {
  return NEXT_STATUS[currentStatus] === nextStatus
}

function hasCompletePostmortem(incident) {
  if (!incident) return false
  return [
    incident.postmortemCause,
    incident.postmortemFix,
    incident.postmortemPrevention,
  ].every((field) => typeof field === 'string' && field.trim().length > 0)
}

function computeServiceHealth(incidents) {
  // Down if there is an Open or Investigating SEV1.
  const hasCriticalOutage = incidents.some(
    (incident) =>
      incident.severity === 'SEV1' &&
      (incident.status === 'Open' || incident.status === 'Investigating')
  )
  if (hasCriticalOutage) return 'Down'

  // Degraded if there is any unresolved incident (Open, Investigating, Mitigated).
  const hasUnresolved = incidents.some((incident) =>
    UNRESOLVED_STATUSES.includes(incident.status)
  )
  if (hasUnresolved) return 'Degraded'

  return 'Operational'
}

function formatIncident(incident, now = new Date()) {
  return {
    ...incident,
    isOverdue: isIncidentOverdue(incident, now),
    nextStatus: NEXT_STATUS[incident.status] || null,
  }
}

function formatServiceWithHealth(service, incidents) {
  const health = computeServiceHealth(incidents)
  const unresolvedCount = incidents.filter((item) =>
    UNRESOLVED_STATUSES.includes(item.status)
  ).length
  const openCount = incidents.filter((item) => item.status === 'Open').length

  return {
    id: service.id,
    name: service.name,
    description: service.description,
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
    health,
    openCount,
    unresolvedCount,
    totalIncidents: incidents.length,
  }
}

module.exports = {
  calculateResponseDueAt,
  isIncidentOverdue,
  isValidStatusTransition,
  hasCompletePostmortem,
  computeServiceHealth,
  formatIncident,
  formatServiceWithHealth,
}
