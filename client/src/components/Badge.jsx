import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  Wrench,
} from 'lucide-react'

export default function Badge({ tone = 'neutral', icon, children }) {
  return (
    <span className={`badge badge-${tone}`}>
      {icon}
      <span>{children}</span>
    </span>
  )
}

export function SeverityBadge({ severity }) {
  const map = {
    SEV1: { tone: 'danger', icon: <AlertCircle size={12} aria-hidden="true" />, label: 'SEV1 Critical' },
    SEV2: { tone: 'warning', icon: <AlertTriangle size={12} aria-hidden="true" />, label: 'SEV2 High' },
    SEV3: { tone: 'info', icon: <Info size={12} aria-hidden="true" />, label: 'SEV3 Low' },
  }
  const config = map[severity] || { tone: 'neutral', label: severity }
  return (
    <Badge tone={config.tone} icon={config.icon}>
      {config.label}
    </Badge>
  )
}

export function StatusBadge({ status }) {
  const map = {
    Open: { tone: 'danger', icon: <AlertCircle size={12} aria-hidden="true" /> },
    Investigating: { tone: 'warning', icon: <Clock size={12} aria-hidden="true" /> },
    Mitigated: { tone: 'info', icon: <Wrench size={12} aria-hidden="true" /> },
    Resolved: { tone: 'success', icon: <CheckCircle2 size={12} aria-hidden="true" /> },
    Closed: { tone: 'neutral', icon: <CheckCircle2 size={12} aria-hidden="true" /> },
  }
  const config = map[status] || { tone: 'neutral' }
  return (
    <Badge tone={config.tone} icon={config.icon}>
      {status}
    </Badge>
  )
}

export function HealthBadge({ health }) {
  const map = {
    Operational: { tone: 'success', icon: <CheckCircle2 size={12} aria-hidden="true" /> },
    Degraded: { tone: 'warning', icon: <AlertTriangle size={12} aria-hidden="true" /> },
    Down: { tone: 'danger', icon: <ShieldAlert size={12} aria-hidden="true" /> },
  }
  const config = map[health] || { tone: 'neutral' }
  return (
    <Badge tone={config.tone} icon={config.icon}>
      {health}
    </Badge>
  )
}

export function RoleBadge({ role }) {
  const map = {
    admin: 'info',
    engineer: 'success',
    viewer: 'neutral',
  }
  return <Badge tone={map[role] || 'neutral'}>{role}</Badge>
}
