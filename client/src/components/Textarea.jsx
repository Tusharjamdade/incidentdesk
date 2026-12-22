import { useId } from 'react'

export default function Textarea({
  label,
  error,
  hint,
  id,
  className = '',
  ...props
}) {
  const generatedId = useId()
  const textareaId = id || generatedId

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={textareaId} className="form-label">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`form-control ${error ? 'has-error' : ''} ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={
          error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined
        }
        {...props}
      />
      {error && (
        <p id={`${textareaId}-error`} className="form-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${textareaId}-hint`} className="form-hint">
          {hint}
        </p>
      )}
    </div>
  )
}
