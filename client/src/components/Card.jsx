export default function Card({
  title,
  action,
  className = '',
  padded = false,
  children,
}) {
  return (
    <section
      className={`card ${padded ? 'card-padding' : ''} ${className}`.trim()}
    >
      {(title || action) && (
        <div className="card-header">
          {title && <h2 className="card-title">{title}</h2>}
          {action}
        </div>
      )}
      {title || action ? <div className="card-body">{children}</div> : children}
    </section>
  )
}
