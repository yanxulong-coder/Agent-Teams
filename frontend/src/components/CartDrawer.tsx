import type { CartItem } from '../types/cart'

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
]

interface CartDrawerProps {
  open: boolean
  items: CartItem[]
  totalPrice: number
  totalQuantity: number
  onClose: () => void
  onUpdateQuantity: (cartId: number, quantity: number) => void
  onRemove: (cartId: number) => void
  onCheckout: () => void
}

export function CartDrawer({
  open,
  items,
  totalPrice,
  totalQuantity,
  onClose,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  return (
    <>
      <div className={`cart-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`cart-drawer ${open ? 'open' : ''}`}>
        <div className="cart-drawer-header">
          <h2>购物车 ({totalQuantity})</h2>
          <button className="cart-close" onClick={onClose} aria-label="关闭">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="48" height="48">
                <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <p>购物车是空的</p>
            </div>
          ) : (
            items.map((item) => {
              const hasImage = item.image_url && !item.image_url.startsWith('linear-gradient');
              return (
              <div key={item.cart_id} className="cart-item">
                <div
                  className="cart-item-image"
                  style={!hasImage ? { background: item.image_url || GRADIENTS[item.product_id % GRADIENTS.length] } : {}}
                >
                  {hasImage ? (
                    <img src={item.image_url || undefined} alt={item.product_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    item.product_name.charAt(0)
                  )}
                </div>
                <div className="cart-item-info">
                  <div className="cart-item-name">{item.product_name}</div>
                  <div className="cart-item-price">¥{item.price.toFixed(2)}</div>
                  <div className="cart-item-controls">
                    <button
                      className="qty-btn"
                      onClick={() => onUpdateQuantity(item.cart_id, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => onUpdateQuantity(item.cart_id, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button className="cart-item-remove" onClick={() => onRemove(item.cart_id)}>
                      删除
                    </button>
                  </div>
                </div>
                <div className="cart-item-subtotal">¥{item.subtotal.toFixed(2)}</div>
              </div>
              )
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-total">
              <span>合计：</span>
              <span className="cart-total-price">¥{totalPrice.toFixed(2)}</span>
            </div>
            <button className="checkout-btn" onClick={onCheckout}>
              结算 ({totalQuantity} 件)
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
