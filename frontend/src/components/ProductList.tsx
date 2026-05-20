import type { Product } from '../types/product'
import { ProductCard } from './ProductCard'
import { SkeletonCard } from './SkeletonCard'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'

interface ProductListProps {
  products: Product[]
  loading: boolean
  error: string | null
  hasMore: boolean
  onLoadMore: () => void
  onRetry: () => void
  onAddToCart: (product: Product) => void
  onViewDetail: (product: Product) => void
}

export function ProductList({ products, loading, error, hasMore, onLoadMore, onRetry, onAddToCart, onViewDetail }: ProductListProps) {
  const sentinelRef = useInfiniteScroll(onLoadMore, hasMore, loading)

  if (error && products.length === 0) {
    return <ErrorState message={error} onRetry={onRetry} />
  }

  if (!loading && products.length === 0) {
    return <EmptyState />
  }

  return (
    <div>
      <div className="products-grid">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
            onViewDetail={onViewDetail}
            index={index}
          />
        ))}
        {loading && Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={`skeleton-${i}`} />
        ))}
      </div>
      {hasMore && <div ref={sentinelRef} className="scroll-sentinel" />}
      {loading && products.length > 0 && (
        <div className="loading-more">加载中...</div>
      )}
    </div>
  )
}
