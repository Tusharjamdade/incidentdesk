import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { extractApiError, extractFieldErrors } from '../utils/formatters'
import Input from '../components/Input'
import Button from '../components/Button'

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Email is required'
    if (!password) nextErrors.password = 'Password is required'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setErrors({})
    setFormError('')

    try {
      const user = await login({ email: email.trim(), password })
      showToast(`Welcome back, ${user.name}`, 'success')
      navigate('/', { replace: true })
    } catch (error) {
      setErrors(extractFieldErrors(error))
      setFormError(extractApiError(error, 'Invalid email or password'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="card auth-card">
        <div className="auth-brand">
          <div className="brand-mark" aria-hidden="true">
            <ShieldAlert size={18} />
          </div>
          <span>IncidentDesk</span>
        </div>

        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">
          Track, investigate, and resolve production incidents.
        </p>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}

          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            error={errors.email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={errors.password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" loading={submitting} loadingText="Signing in..." style={{ width: '100%' }}>
            Sign in
          </Button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="auth-link">
            Create one
          </Link>
        </p>
      </div>
    </main>
  )
}
