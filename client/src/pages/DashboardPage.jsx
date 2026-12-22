import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Clock,
  Server,
  Timer,
} from 'lucide-react'
import { getDashboardApi } from '../api/dashboardApi'
import {
  extractApiError,
  formatDurationMinutes,
  formatRelativeTime,
} from '../utils/formatters'
import Card from '../components/Card'
import Badge, {
  HealthBadge,
  SeverityBadge,
  StatusBadge,
} from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorBanner from '../components/ErrorBanner'
import { SkeletonCard } from '../components/Skeleton'

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getDashboardApi()
      setData(result)
    } catch (err) {
      setError(extractApiError(err, 'Failed to load dashboard'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Operations Overview</h2>
          <p className="page-subtitle">
            Live incident pressure, SLA status, and service health across your stack.
          </p>
        </div>
        <Link to="/incidents" className="btn btn-primary">
          <span>View incidents</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {loading && (
        <>
          <div className="stats-grid">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="services-grid">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </>
      )}

      {!loading && data && (
        <>
          <section className="stats-grid" aria-label="Incident statistics">
            <div className="card stat-card">
              <div className="stat-top">
                <span>Unresolved incidents</span>
                <AlertTriangle size={18} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              </div>
              <div className="stat-value">{data.totalUnresolved}</div>
              <div className="stat-detail">
                <Badge tone="danger">SEV1: {data.unresolvedBySeverity.SEV1}</Badge>
                <Badge tone="warning">SEV2: {data.unresolvedBySeverity.SEV2}</Badge>
                <Badge tone="info">SEV3: {data.unresolvedBySeverity.SEV3}</Badge>
              </div>
            </div>

            <div className="card stat-card">
              <div className="stat-top">
                <span>Overdue responses</span>
                <Clock
                  size={18}
                  style={{ color: data.overdueCount > 0 ? 'var(--danger)' : 'var(--success)' }}
                  aria-hidden="true"
                />
              </div>
              <div
                className="stat-value"
                style={{ color: data.overdueCount > 0 ? 'var(--danger-text)' : undefined }}
              >
                {data.overdueCount}
              </div>
              <div className="stat-detail">
                <span>Open incidents past their response SLA</span>
              </div>
            </div>

            <div className="card stat-card">
              <div className="stat-top">
                <span>Avg time to resolve</span>
                <Timer size={18} style={{ color: 'var(--success)' }} aria-hidden="true" />
              </div>
              <div className="stat-value">
                {formatDurationMinutes(data.averageResolutionMinutes)}
              </div>
              <div className="stat-detail">
                <span>
                  {data.resolvedCount > 0
                    ? `Across ${data.resolvedCount} resolved incident(s)`
                    : 'No resolved incidents yet'}
                </span>
              </div>
            </div>

            <div className="card stat-card">
              <div className="stat-top">
                <span>Monitored services</span>
                <Server size={18} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              </div>
              <div className="stat-value">{data.totalServices}</div>
              <div className="stat-detail">
                <span>
                  {data.services.filter((s) => s.health === 'Operational').length} operational
                </span>
              </div>
            </div>
          </section>

          <section aria-label="Service health">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-3)',
              }}
            >
              <h3 style={{ margin: 0, fontSize: 'var(--text-lg)' }}>Service Health</h3>
              <Link to="/services" className="back-link">
                Manage services <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {data.services.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<Server size={20} />}
                  title="No services registered yet"
                  description="An admin can add services so teams can report and track incidents against them."
                />
              </Card>
            ) : (
              <div className="services-grid">
                {data.services.map((service) => (
                  <article key={service.id} className="card service-card">
                    <div className="service-card-head">
                      <h4 className="service-card-title">{service.name}</h4>
                      <HealthBadge health={service.health} />
                    </div>
                    <p className="service-card-desc">{service.description}</p>
                    <div className="service-card-meta">
                      <span>{service.unresolvedCount} unresolved</span>
                      <span>{service.totalIncidents} total</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <Card
            title="Recent Incidents"
            action={
              <Link to="/incidents" className="back-link">
                View all <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          >
            {data.recentIncidents.length === 0 ? (
              <EmptyState
                icon={<Activity size={20} />}
                title="No incidents reported yet"
                description="Everything is quiet. Reported incidents will appear here."
              />
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Incident</th>
                      <th>Service</th>
                      <th>Severity</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentIncidents.map((incident) => (
                      <tr key={incident.id}>
                        <td>
                          <Link
                            to={`/incidents/${incident.id}`}
                            className="incident-row-title"
                          >
                            {incident.title}
                          </Link>
                          {incident.isOverdue && (
                            <span style={{ marginLeft: 8 }}>
                              <Badge tone="danger">Overdue</Badge>
                            </span>
                          )}
                        </td>
                        <td>{incident.service?.name}</td>
                        <td>
                          <SeverityBadge severity={incident.severity} />
                        </td>
                        <td>
                          <StatusBadge status={incident.status} />
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>
                          {formatRelativeTime(incident.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </>
  )
}
