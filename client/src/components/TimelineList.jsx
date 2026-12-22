import {
  Activity,
  AlertTriangle,
  MessageSquare,
  PlusCircle,
  UserCheck,
} from 'lucide-react'
import { formatDateTime } from '../utils/formatters'
import EmptyState from './EmptyState'

const typeConfig = {
  created: { icon: <PlusCircle size={15} aria-hidden="true" />, label: 'Created' },
  status: { icon: <Activity size={15} aria-hidden="true" />, label: 'Status' },
  severity: { icon: <AlertTriangle size={15} aria-hidden="true" />, label: 'Severity' },
  assignee: { icon: <UserCheck size={15} aria-hidden="true" />, label: 'Assignee' },
  comment: { icon: <MessageSquare size={15} aria-hidden="true" />, label: 'Comment' },
}

export default function TimelineList({ entries }) {
  if (!entries || entries.length === 0) {
    return (
      <EmptyState
        icon={<Activity size={20} />}
        title="No timeline events yet"
        description="Updates, status changes, and comments will appear here."
      />
    )
  }

  return (
    <ol className="timeline">
      {entries.map((entry) => {
        const config = typeConfig[entry.type] || typeConfig.comment
        return (
          <li key={entry.id} className="timeline-item">
            <span className="timeline-dot">{config.icon}</span>
            <div className="timeline-content">
              <div className="timeline-meta">
                <span className="timeline-actor">{entry.actor?.name || 'Unknown'}</span>
                <span>·</span>
                <span>{config.label}</span>
                <span>·</span>
                <time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}</time>
              </div>
              <p className="timeline-message">{entry.message}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
