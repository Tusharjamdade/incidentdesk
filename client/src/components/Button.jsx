export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  loadingText = 'Saving...',
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
    size === 'icon' ? 'btn-icon' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? loadingText : children}
    </button>
  )
}
