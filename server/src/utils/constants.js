const ROLES = ['admin', 'engineer', 'viewer']
const ASSIGNABLE_ROLES = ['admin', 'engineer']
const SEVERITIES = ['SEV1', 'SEV2', 'SEV3']

const STATUS_FLOW = [
  'Open',
  'Investigating',
  'Mitigated',
  'Resolved',
  'Closed',
]

const UNRESOLVED_STATUSES = ['Open', 'Investigating', 'Mitigated']

// Strictly one step forward; no skipping and no going backwards.
const NEXT_STATUS = {
  Open: 'Investigating',
  Investigating: 'Mitigated',
  Mitigated: 'Resolved',
  Resolved: 'Closed',
  Closed: null,
}

// Response SLA window in minutes, calculated from createdAt.
const RESPONSE_SLA_MINUTES = {
  SEV1: 15,
  SEV2: 60,
  SEV3: 240,
}

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/

// Explicit safe user projection so passwordHash is never returned.
const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
}

const userSummarySelect = {
  id: true,
  name: true,
  email: true,
  role: true,
}

const serviceSummarySelect = {
  id: true,
  name: true,
  description: true,
}

module.exports = {
  ROLES,
  ASSIGNABLE_ROLES,
  SEVERITIES,
  STATUS_FLOW,
  UNRESOLVED_STATUSES,
  NEXT_STATUS,
  RESPONSE_SLA_MINUTES,
  OBJECT_ID_REGEX,
  userPublicSelect,
  userSummarySelect,
  serviceSummarySelect,
}
