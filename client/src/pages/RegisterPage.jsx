import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { extractApiError, extractFieldErrors } from '../utils/formatters'
import Input from '../components/Input'
import Button from '../components/Button'

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [name, setName] = useState('')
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
    if (name.trim().length < 2) nextErrors.name = 'Name must be at least 2 characters'
    if (!email.trim()) nextErrors.email = 'Email is required'
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setErrors({})
    setFormError('')

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      showToast('Account created. You have viewer access by default.', 'success')
      navigate('/', { replace: true })
    } catch (error) {
      setErrors(extractFieldErrors(error))
      setFormError(extractApiError(error, 'Could not create account'))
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

        <h1 className="auth-title">Create an account</h1>
        <p className="auth-subtitle">
          New accounts start with read-only viewer access. An admin can grant engineer permissions.
        </p>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}

          <Input
            label="Full name"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            value={name}
            error={errors.name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
            value={email}
            error={errors.email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            value={password}
            error={errors.password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button type="submit" loading={submitting} loadingText="Creating account..." style={{ width: '100%' }}>
            Create account
          </Button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
