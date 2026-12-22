import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

const icons = {
  success: <CheckCircle2 size={18} style={{ color: 'var(--success)' }} aria-hidden="true" />,
  error: <AlertCircle size={18} style={{ color: 'var(--danger)' }} aria-hidden="true" />,
  info: <Info size={18} style={{ color: 'var(--accent)' }} aria-hidden="true" />,
}

export default function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          {icons[toast.type] || icons.info}
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            style={{ width: 24, height: 24 }}
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
