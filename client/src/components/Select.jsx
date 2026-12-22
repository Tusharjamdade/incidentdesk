import { useId } from 'react'

export default function Select({
  label,
  error,
  hint,
  id,
  className = '',
  children,
  ...props
}) {
  const generatedId = useId()
  const selectId = id || generatedId

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`form-control ${error ? 'has-error' : ''} ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={
          error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined
        }
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="form-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${selectId}-hint`} className="form-hint">
          {hint}
        </p>
      )}
    </div>
  )
}
