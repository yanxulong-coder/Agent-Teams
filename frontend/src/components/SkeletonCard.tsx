export function SkeletonCard() {
  return (
    <div className="product-card skeleton">
      <div className="skeleton-image" />
      <div className="product-info">
        <div className="skeleton-line skeleton-category" />
        <div className="skeleton-line skeleton-name" />
        <div className="skeleton-line skeleton-price" />
      </div>
    </div>
  )
}
