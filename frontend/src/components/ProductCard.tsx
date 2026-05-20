import type { Product } from '../types/product'
import { useInView } from '../hooks/useInView'

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
  onViewDetail: (product: Product) => void
  index?: number
}

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
]

export function ProductCard({ product, onAddToCart, onViewDetail, index = 0 }: ProductCardProps) {
  const { ref, inView } = useInView(0.1)
  const imageUrl = product.image_url || GRADIENTS[product.id % GRADIENTS.length]
  const isGradient = imageUrl?.startsWith('linear-gradient')

  return (
    <div
      ref={ref}
      className={`product-card ${inView ? 'product-card-visible' : 'product-card-hidden'}`}
      style={{ transitionDelay: `${(index % 4) * 0.1}s` }}
    >
      <div
        className="product-image"
        style={isGradient ? { background: imageUrl } : {}}
        onClick={() => onViewDetail(product)}
      >
        {isGradient ? (
          <span className="product-image-text">{product.name.charAt(0)}</span>
        ) : (
          <img src={imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name" onClick={() => onViewDetail(product)}>{product.name}</h3>
        <div className="product-price">{product.price.toFixed(2)}</div>
        <div className="product-actions">
          <button className="add-cart-btn" onClick={(e) => { e.stopPropagation(); onAddToCart(product) }}>
            加入购物车
          </button>
          <button className="detail-btn" onClick={(e) => { e.stopPropagation(); onViewDetail(product) }}>
            查看详情
          </button>
        </div>
      </div>
    </div>
  )
}
