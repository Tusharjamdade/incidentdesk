import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
} from 'lucide-react'
import { listIncidentsApi } from '../api/incidentsApi'
import { listServicesApi } from '../api/servicesApi'
import { listAssigneesApi } from '../api/usersApi'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { SEVERITIES, STATUS_FLOW } from '../utils/constants'
import { extractApiError, formatRelativeTime } from '../utils/formatters'
import Button from '../components/Button'
import Badge, { SeverityBadge, StatusBadge } from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorBanner from '../components/ErrorBanner'
import { Skeleton } from '../components/Skeleton'
import CreateIncidentModal from '../components/CreateIncidentModal'

export default function IncidentsPage() {
  const { canEditIncidents } = useAuth()
  const { showToast } = useToast()

  const [incidents, setIncidents] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [services, setServices] = useState([])
  const [assignees, setAssignees] = useState([])

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 300)
  const [statusFilter, setStatusFilter] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [serviceFilter, setServiceFilter] = useState('')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    listServicesApi()
      .then(setServices)
      .catch(() => {})

    if (canEditIncidents) {
      listAssigneesApi()
        .then(setAssignees)
        .catch(() => {})
    }
  }, [canEditIncidents])

  const loadIncidents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = { page, limit: 10 }
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      if (statusFilter) params.status = statusFilter
      if (severityFilter) params.severity = severityFilter
      if (serviceFilter) params.service = serviceFilter

      const result = await listIncidentsApi(params)
      setIncidents(result.items)
      setPagination(result.pagination)
    } catch (err) {
      setError(extractApiError(err, 'Failed to load incidents'))
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, statusFilter, severityFilter, serviceFilter])

  useEffect(() => {
    loadIncidents()
  }, [loadIncidents])

  function resetFilters() {
    setSearch('')
    setStatusFilter('')
    setSeverityFilter('')
    setServiceFilter('')
    setPage(1)
  }

  function handleCreated() {
    setCreateOpen(false)
    showToast('Incident reported successfully', 'success')
    if (page === 1) {
      loadIncidents()
    } else {
      setPage(1)
    }
  }

  const hasFilters = Boolean(search || statusFilter || severityFilter || serviceFilter)

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Incidents</h2>
          <p className="page-subtitle">
            Search, filter, and respond to production incidents.
          </p>
        </div>

        {canEditIncidents && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus size={16} aria-hidden="true" />
            <span>New incident</span>
          </Button>
        )}
      </div>

      {error && <ErrorBanner message={error} onRetry={loadIncidents} />}

      <div className="card">
        <div className="filters-bar">
          <div className="search-box">
            <Search size={16} className="search-box-icon" aria-hidden="true" />
            <label htmlFor="incident-search" className="sr-only">
              Search incidents
            </label>
            <input
              id="incident-search"
              type="search"
              className="form-control"
              placeholder="Search title or description..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>

          <label htmlFor="filter-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="filter-status"
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="">All statuses</option>
            {STATUS_FLOW.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <label htmlFor="filter-severity" className="sr-only">
            Filter by severity
          </label>
          <select
            id="filter-severity"
            className="form-control filter-select"
            value={severityFilter}
            onChange={(e) => {
              setSeverityFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="">All severities</option>
            {SEVERITIES.map((severity) => (
              <option key={severity} value={severity}>
                {severity}
              </option>
            ))}
          </select>

          <label htmlFor="filter-service" className="sr-only">
            Filter by service
          </label>
          <select
            id="filter-service"
            className="form-control filter-select"
            value={serviceFilter}
            onChange={(e) => {
              setServiceFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="">All services</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>

        {loading && (
          <div style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Skeleton height={22} />
            <Skeleton height={22} />
            <Skeleton height={22} />
            <Skeleton height={22} />
          </div>
        )}

        {!loading && incidents.length === 0 && (
          <EmptyState
            icon={<AlertTriangle size={20} />}
            title={hasFilters ? 'No matching incidents' : 'No incidents yet'}
            description={
              hasFilters
                ? 'Try adjusting your search or filter selections.'
                : 'Reported production incidents will appear in this list.'
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : canEditIncidents ? (
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus size={16} aria-hidden="true" />
                  <span>Report incident</span>
                </Button>
              ) : null
            }
          />
        )}

        {!loading && incidents.length > 0 && (
          <>
            <div className="table-wrapper incidents-table-desktop">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Incident</th>
                    <th>Service</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Assignee</th>
                    <th>Reported</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((incident) => (
                    <tr key={incident.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <Link
                            to={`/incidents/${incident.id}`}
                            className="incident-row-title"
                          >
                            {incident.title}
                          </Link>
                          {incident.isOverdue && (
                            <Badge tone="danger">Overdue</Badge>
                          )}
                        </div>
                      </td>
                      <td>{incident.service?.name}</td>
                      <td>
                        <SeverityBadge severity={incident.severity} />
                      </td>
                      <td>
                        <StatusBadge status={incident.status} />
                      </td>
                      <td style={{ color: incident.assignee ? 'var(--text)' : 'var(--text-muted)' }}>
                        {incident.assignee?.name || 'Unassigned'}
                      </td>
                      <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {formatRelativeTime(incident.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="incident-cards-mobile">
              {incidents.map((incident) => (
                <Link
                  key={incident.id}
                  to={`/incidents/${incident.id}`}
                  className="incident-mobile-card"
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 'var(--text-sm)' }}>{incident.title}</strong>
                    {incident.isOverdue && <Badge tone="danger">Overdue</Badge>}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <SeverityBadge severity={incident.severity} />
                    <StatusBadge status={incident.status} />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <span>{incident.service?.name}</span>
                    <span>{incident.assignee?.name || 'Unassigned'}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="pagination-bar">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="pagination-actions">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  <span>Previous</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  <span>Next</span>
                  <ChevronRight size={14} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {canEditIncidents && (
        <CreateIncidentModal
          isOpen={createOpen}
          services={services}
          assignees={assignees}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </>
  )
}
