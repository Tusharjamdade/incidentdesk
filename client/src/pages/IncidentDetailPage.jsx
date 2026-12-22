import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Lock, Send } from 'lucide-react'
import {
  addCommentApi,
  getIncidentApi,
  getTimelineApi,
  updateIncidentApi,
  updateIncidentStatusApi,
} from '../api/incidentsApi'
import { listAssigneesApi } from '../api/usersApi'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { SEVERITIES } from '../utils/constants'
import { extractApiError, formatDateTime } from '../utils/formatters'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge, { SeverityBadge, StatusBadge } from '../components/Badge'
import Select from '../components/Select'
import Textarea from '../components/Textarea'
import StatusStepper from '../components/StatusStepper'
import TimelineList from '../components/TimelineList'
import ConfirmModal from '../components/ConfirmModal'
import ErrorBanner from '../components/ErrorBanner'
import { SkeletonCard } from '../components/Skeleton'

export default function IncidentDetailPage() {
  const { id } = useParams()
  const { canEditIncidents } = useAuth()
  const { showToast } = useToast()

  const [incident, setIncident] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [assignees, setAssignees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [comment, setComment] = useState('')
  const [commentError, setCommentError] = useState('')
  const [savingComment, setSavingComment] = useState(false)

  const [savingMeta, setSavingMeta] = useState(false)
  const [savingStatus, setSavingStatus] = useState(false)
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false)

  const [postmortem, setPostmortem] = useState({
    postmortemCause: '',
    postmortemFix: '',
    postmortemPrevention: '',
  })
  const [savingPostmortem, setSavingPostmortem] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [incidentData, timelineData] = await Promise.all([
        getIncidentApi(id),
        getTimelineApi(id),
      ])
      setIncident(incidentData)
      setTimeline(timelineData)
      setPostmortem({
        postmortemCause: incidentData.postmortemCause || '',
        postmortemFix: incidentData.postmortemFix || '',
        postmortemPrevention: incidentData.postmortemPrevention || '',
      })
    } catch (err) {
      setError(extractApiError(err, 'Failed to load incident'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (canEditIncidents) {
      listAssigneesApi()
        .then(setAssignees)
        .catch(() => {})
    }
  }, [canEditIncidents])

  const isClosed = incident?.status === 'Closed'
  const isResolved = incident?.status === 'Resolved'
  const canModify = canEditIncidents && !isClosed
  const canEditPostmortem = canEditIncidents && isResolved

  async function refreshTimeline() {
    const entries = await getTimelineApi(id)
    setTimeline(entries)
  }

  async function handleStatusTransition(nextStatus) {
    setSavingStatus(true)
    try {
      const updated = await updateIncidentStatusApi(id, nextStatus)
      setIncident(updated)
      setPostmortem({
        postmortemCause: updated.postmortemCause || '',
        postmortemFix: updated.postmortemFix || '',
        postmortemPrevention: updated.postmortemPrevention || '',
      })
      await refreshTimeline()
      setConfirmCloseOpen(false)
      showToast(`Status updated to ${nextStatus}`, 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update status'), 'error')
      setConfirmCloseOpen(false)
    } finally {
      setSavingStatus(false)
    }
  }

  async function handleSeverityChange(nextSeverity) {
    setSavingMeta(true)
    try {
      const updated = await updateIncidentApi(id, { severity: nextSeverity })
      setIncident(updated)
      await refreshTimeline()
      showToast(`Severity updated to ${nextSeverity}`, 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update severity'), 'error')
    } finally {
      setSavingMeta(false)
    }
  }

  async function handleAssigneeChange(nextAssigneeId) {
    setSavingMeta(true)
    try {
      const updated = await updateIncidentApi(id, {
        assigneeId: nextAssigneeId || null,
      })
      setIncident(updated)
      await refreshTimeline()
      showToast('Assignee updated', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update assignee'), 'error')
    } finally {
      setSavingMeta(false)
    }
  }

  async function handlePostmortemSubmit(event) {
    event.preventDefault()
    setSavingPostmortem(true)
    try {
      const updated = await updateIncidentApi(id, postmortem)
      setIncident(updated)
      showToast('Postmortem saved', 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save postmortem'), 'error')
    } finally {
      setSavingPostmortem(false)
    }
  }

  async function handleCommentSubmit(event) {
    event.preventDefault()
    if (!comment.trim()) {
      setCommentError('Please enter a comment')
      return
    }
    setSavingComment(true)
    setCommentError('')
    try {
      const entry = await addCommentApi(id, comment.trim())
      setTimeline((prev) => [...prev, entry])
      setComment('')
      showToast('Comment added', 'success')
    } catch (err) {
      setCommentError(extractApiError(err, 'Failed to post comment'))
    } finally {
      setSavingComment(false)
    }
  }

  const postmortemComplete = [
    incident?.postmortemCause,
    incident?.postmortemFix,
    incident?.postmortemPrevention,
  ].every((field) => typeof field === 'string' && field.trim().length > 0)

  if (loading) {
    return (
      <div className="form-stack">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }

  if (error || !incident) {
    return (
      <div className="form-stack">
        <Link to="/incidents" className="back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to incidents</span>
        </Link>
        <ErrorBanner message={error || 'Incident not found'} onRetry={loadData} />
      </div>
    )
  }

  return (
    <>
      <div className="form-stack" style={{ gap: 'var(--space-3)' }}>
        <Link to="/incidents" className="back-link">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to incidents</span>
        </Link>

        <div className="page-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
              {incident.isOverdue && <Badge tone="danger">Overdue SLA</Badge>}
              {isClosed && (
                <Badge tone="neutral" icon={<Lock size={12} aria-hidden="true" />}>
                  Read only
                </Badge>
              )}
            </div>
            <h2 className="page-title">{incident.title}</h2>
            <p className="page-subtitle">
              {incident.service?.name} · Reported by {incident.createdBy?.name} on{' '}
              {formatDateTime(incident.createdAt)}
            </p>
          </div>

          {canModify && incident.nextStatus && (
            <Button
              loading={savingStatus}
              loadingText="Updating..."
              disabled={incident.nextStatus === 'Closed' && !postmortemComplete}
              title={
                incident.nextStatus === 'Closed' && !postmortemComplete
                  ? 'Save all 3 postmortem fields before closing'
                  : undefined
              }
              onClick={() => {
                if (incident.nextStatus === 'Closed') {
                  setConfirmCloseOpen(true)
                } else {
                  handleStatusTransition(incident.nextStatus)
                }
              }}
            >
              <span>Move to {incident.nextStatus}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {isClosed && (
        <div className="alert alert-info" role="status">
          <Lock size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>This incident is closed and read only. No further edits or comments are allowed.</span>
        </div>
      )}

      {isResolved && canEditIncidents && !postmortemComplete && (
        <div className="alert alert-warning" role="status">
          <span>
            Complete and save all three postmortem fields below before closing this incident.
          </span>
        </div>
      )}

      <Card padded>
        <StatusStepper currentStatus={incident.status} />
      </Card>

      <div className="detail-grid">
        <div className="detail-main">
          <Card title="Description">
            <p style={{ margin: 0, whiteSpace: 'pre-wrap', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              {incident.description}
            </p>
          </Card>

          <Card title="Postmortem">
            <form className="form-stack" onSubmit={handlePostmortemSubmit}>
              {!isResolved && !isClosed && (
                <p className="form-hint">
                  Postmortem fields become editable once the incident is marked as Resolved.
                </p>
              )}

              <Textarea
                label="Root cause"
                placeholder="What caused this incident?"
                value={postmortem.postmortemCause}
                disabled={!canEditPostmortem || savingPostmortem}
                onChange={(e) =>
                  setPostmortem({ ...postmortem, postmortemCause: e.target.value })
                }
              />

              <Textarea
                label="Fix applied"
                placeholder="How was the incident mitigated and resolved?"
                value={postmortem.postmortemFix}
                disabled={!canEditPostmortem || savingPostmortem}
                onChange={(e) =>
                  setPostmortem({ ...postmortem, postmortemFix: e.target.value })
                }
              />

              <Textarea
                label="Prevention steps"
                placeholder="What will prevent this from happening again?"
                value={postmortem.postmortemPrevention}
                disabled={!canEditPostmortem || savingPostmortem}
                onChange={(e) =>
                  setPostmortem({
                    ...postmortem,
                    postmortemPrevention: e.target.value,
                  })
                }
              />

              {canEditPostmortem && (
                <div>
                  <Button type="submit" loading={savingPostmortem}>
                    Save postmortem
                  </Button>
                </div>
              )}
            </form>
          </Card>

          <Card title="Timeline">
            <TimelineList entries={timeline} />

            {canModify && (
              <form
                onSubmit={handleCommentSubmit}
                className="form-stack"
                style={{
                  marginTop: 'var(--space-5)',
                  paddingTop: 'var(--space-5)',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <Textarea
                  label="Add a comment"
                  placeholder="Share investigation updates, findings, or next steps..."
                  value={comment}
                  error={commentError}
                  onChange={(e) => setComment(e.target.value)}
                />
                <div>
                  <Button type="submit" loading={savingComment} loadingText="Posting...">
                    <Send size={15} aria-hidden="true" />
                    <span>Post comment</span>
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>

        <aside className="detail-side">
          <Card title="Details">
            <div className="meta-list">
              <div className="meta-item">
                <span className="meta-label">Service</span>
                <span className="meta-value">{incident.service?.name}</span>
              </div>

              <div className="meta-item">
                <Select
                  label="Severity"
                  value={incident.severity}
                  disabled={!canModify || savingMeta}
                  onChange={(e) => handleSeverityChange(e.target.value)}
                >
                  {SEVERITIES.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="meta-item">
                {canModify ? (
                  <Select
                    label="Assignee"
                    value={incident.assignee?.id || ''}
                    disabled={savingMeta}
                    onChange={(e) => handleAssigneeChange(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {assignees.map((person) => (
                      <option key={person.id} value={person.id}>
                        {person.name} ({person.role})
                      </option>
                    ))}
                  </Select>
                ) : (
                  <>
                    <span className="meta-label">Assignee</span>
                    <span className="meta-value">
                      {incident.assignee?.name || 'Unassigned'}
                    </span>
                  </>
                )}
              </div>

              <div className="meta-item">
                <span className="meta-label">Response due by</span>
                <span
                  className="meta-value"
                  style={{ color: incident.isOverdue ? 'var(--danger-text)' : undefined }}
                >
                  {formatDateTime(incident.responseDueAt)}
                </span>
              </div>

              {incident.resolvedAt && (
                <div className="meta-item">
                  <span className="meta-label">Resolved at</span>
                  <span className="meta-value">{formatDateTime(incident.resolvedAt)}</span>
                </div>
              )}

              <div className="meta-item">
                <span className="meta-label">Created at</span>
                <span className="meta-value">{formatDateTime(incident.createdAt)}</span>
              </div>
            </div>
          </Card>
        </aside>
      </div>

      <ConfirmModal
        isOpen={confirmCloseOpen}
        title="Close incident"
        message="Closing this incident makes it permanently read only. Are you sure you want to proceed?"
        confirmLabel="Close incident"
        loadingText="Closing..."
        confirmVariant="primary"
        loading={savingStatus}
        onConfirm={() => handleStatusTransition('Closed')}
        onCancel={() => setConfirmCloseOpen(false)}
      />
    </>
  )
}
