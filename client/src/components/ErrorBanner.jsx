import { AlertCircle } from 'lucide-react'
import Button from './Button'

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="alert alert-danger" role="alert">
      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0 }}>{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  )
}
