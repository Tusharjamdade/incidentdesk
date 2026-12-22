import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import EmptyState from '../components/EmptyState'

export default function NotFoundPage() {
  return (
    <div className="card">
      <EmptyState
        icon={<AlertCircle size={22} />}
        title="Page not found"
        description="The page you're looking for doesn't exist or has been moved."
        action={
          <Link to="/" className="btn btn-primary">
            Back to dashboard
          </Link>
        }
      />
    </div>
  )
}
