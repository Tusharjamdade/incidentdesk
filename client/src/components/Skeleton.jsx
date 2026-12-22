export function Skeleton({ width = '100%', height = 16, style = {} }) {
  return (
    <span
      className="skeleton"
      aria-hidden="true"
      style={{ width, height, ...style }}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Skeleton width="45%" height={14} />
      <Skeleton width="35%" height={28} />
      <Skeleton width="70%" height={12} />
    </div>
  )
}
