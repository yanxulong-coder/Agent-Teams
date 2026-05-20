import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import type { Product, ProductDetail, SearchParams } from './types/product'
import type { CartItem } from './types/cart'
import type { User } from './types/user'
import { searchProducts } from './api/productApi'
import { addToCart, getCart, updateCartItem, removeCartItem, getProductDetail } from './api/cartApi'
import { getMe } from './api/authApi'
import { useDebounce } from './hooks/useDebounce'
import { SearchBox } from './components/SearchBox'
import { FilterPanel } from './components/FilterPanel'
import { ProductList } from './components/ProductList'
import { CartDrawer } from './components/CartDrawer'
import { ProductDetailModal } from './components/ProductDetailModal'
import { Toast } from './components/Toast'
import { ProtectedRoute } from './components/ProtectedRoute'
import { HeroSection } from './components/HeroSection'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { AdminLayout } from './components/AdminLayout'
import { AdminSubAdmins } from './pages/AdminSubAdmins'
import { AdminProducts } from './pages/AdminProducts'
import { AdminTransactions } from './pages/AdminTransactions'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'

interface ToastState {
  message: string
  type: 'success' | 'error'
}

function ShopPage({ user, token, cartOpen, setCartOpen, setCartCount, navigate }: { user: User | null; token: string | null; cartOpen: boolean; setCartOpen: (open: boolean) => void; setCartCount: (count: number) => void; navigate: (to: string, options?: any) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | undefined>()
  const [minPrice, setMinPrice] = useState<number | undefined>()
  const [maxPrice, setMaxPrice] = useState<number | undefined>()
  const [products, setProducts] = useState<Product[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAppending, setIsAppending] = useState(false)

  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [cartTotal, setCartTotal] = useState(0)
  const [cartCount, setLocalCartCount] = useState(0)

  const [selectedProduct, setSelectedProduct] = useState<ProductDetail | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const [toast, setToast] = useState<ToastState | null>(null)

  const debouncedQuery = useDebounce(query, 300)
  const size = 20

  const fetchProducts = useCallback(async (pageNum: number, append: boolean) => {
    setLoading(true)
    setError(null)
    try {
      const params: SearchParams = {
        q: debouncedQuery || undefined,
        category,
        min_price: minPrice,
        max_price: maxPrice,
        page: pageNum,
        size,
      }
      const res = await searchProducts(params)
      if (res.code === 200) {
        setProducts((prev) => append ? [...prev, ...res.data.items] : res.data.items)
        setTotalPages(res.data.total_pages)
        setPage(pageNum)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '请求失败')
    } finally {
      setLoading(false)
      setIsAppending(false)
    }
  }, [debouncedQuery, category, minPrice, maxPrice])

  const fetchCart = useCallback(async () => {
    try {
      const res = await getCart()
      if (res.code === 200) {
        setCartItems(res.data.items)
        setCartTotal(res.data.total_price)
        setLocalCartCount(res.data.total_quantity)
        setCartCount(res.data.total_quantity)
      }
    } catch {
      // silently fail
    }
  }, [])

  useEffect(() => { fetchCart() }, [fetchCart])

  // 组件挂载时获取产品列表
  useEffect(() => {
    fetchProducts(1, false)
  }, [])

  // 搜索参数变化时重新获取
  useEffect(() => {
    setProducts([])
    setPage(1)
    setIsAppending(false)
    fetchProducts(1, false)
  }, [debouncedQuery, category, minPrice, maxPrice])

  const handleLoadMore = useCallback(() => {
    if (!loading && !isAppending && page < totalPages) {
      setIsAppending(true)
      fetchProducts(page + 1, true)
    }
  }, [loading, isAppending, page, totalPages, fetchProducts])

  const handleFilter = (filters: { category?: string; min_price?: number; max_price?: number }) => {
    setCategory(filters.category)
    setMinPrice(filters.min_price)
    setMaxPrice(filters.max_price)
  }

  const handleReset = () => {
    setCategory(undefined)
    setMinPrice(undefined)
    setMaxPrice(undefined)
  }

  const handleAddToCart = async (product: Product) => {
    try {
      await addToCart(product.id, 1)
      setToast({ message: `已添加 ${product.name} 到购物车`, type: 'success' })
      fetchCart()
    } catch {
      setToast({ message: '添加失败，请重试', type: 'error' })
    }
  }

  const handleAddToCartFromDetail = async (productId: number, quantity: number) => {
    try {
      await addToCart(productId, quantity)
      setToast({ message: '已添加到购物车', type: 'success' })
      fetchCart()
    } catch {
      setToast({ message: '添加失败，请重试', type: 'error' })
    }
  }

  const handleUpdateQuantity = async (cartId: number, quantity: number) => {
    try {
      if (quantity <= 0) {
        await removeCartItem(cartId)
      } else {
        await updateCartItem(cartId, quantity)
      }
      fetchCart()
    } catch {
      setToast({ message: '更新失败', type: 'error' })
    }
  }

  const handleRemoveItem = async (cartId: number) => {
    try {
      await removeCartItem(cartId)
      fetchCart()
    } catch {
      setToast({ message: '删除失败', type: 'error' })
    }
  }

  const handleCheckout = () => {
    setCartOpen(false)
    navigate('/checkout', {
      state: {
        cartItems: cartItems.map(item => ({
          id: item.cart_id,
          product_id: item.product_id,
          product_name: item.product_name,
          product_price: item.price,
          product_image: item.image_url,
          quantity: item.quantity,
        })),
        totalAmount: cartTotal,
      },
    })
  }

  const handleViewDetail = async (product: Product) => {
    try {
      const res = await getProductDetail(product.id)
      if (res.code === 200) {
        setSelectedProduct(res.data)
        setDetailOpen(true)
      }
    } catch {
      setToast({ message: '加载商品详情失败', type: 'error' })
    }
  }

  return (
    <>
      <HeroSection />
      <main className="main-content">
        <div className="search-section">
          <SearchBox value={query} onChange={setQuery} />
          <FilterPanel onFilter={handleFilter} onReset={handleReset} />
        </div>
        <div className="results-info">
          {products.length > 0 && <span>共 {products.length} 件商品</span>}
        </div>
        <ProductList
          products={products}
          loading={loading}
          error={error}
          hasMore={page < totalPages}
          onLoadMore={handleLoadMore}
          onRetry={() => fetchProducts(1, false)}
          onAddToCart={handleAddToCart}
          onViewDetail={handleViewDetail}
        />
      </main>

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        totalPrice={cartTotal}
        totalQuantity={cartCount}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      <ProductDetailModal
        product={selectedProduct}
        open={detailOpen}
        onClose={() => { setDetailOpen(false); setSelectedProduct(null) }}
        onAddToCart={handleAddToCartFromDetail}
        user={user}
        token={token}
      />

      {toast && (
        <Toast
          key={toast.message + Date.now()}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  )
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const navigate = useNavigate()

  // Restore auth from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('auth_token')
    if (savedToken) {
      getMe(savedToken).then((res) => {
        if (res.code === 0 && res.data) {
          setUser(res.data)
          setToken(savedToken)
        } else {
          localStorage.removeItem('auth_token')
        }
      }).catch(() => {
        localStorage.removeItem('auth_token')
      })
    }
  }, [])

  const handleLogin = (newUser: User, newToken: string) => {
    setUser(newUser)
    setToken(newToken)
  }

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    setUser(null)
    setToken(null)
    navigate('/')
  }

  return (
    <div className="app">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28" style={{ marginRight: 8 }}>
            <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
          数码商城
        </Link>
        <div className="navbar-right">
          <button className="navbar-cart" onClick={() => setCartOpen(true)} aria-label="购物车">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
            )}
          </button>
          {user ? (
            <div className="navbar-user">
              <span className="user-greeting">
                {user.role === 'super_admin' && <span className="role-badge admin">管理员</span>}
                {user.role === 'sub_admin' && <span className="role-badge sub-admin">子管理员</span>}
                {user.username}
              </span>
              {user && (user.role === 'super_admin' || user.role === 'sub_admin') && (
                <Link to="/admin" className="admin-link-btn">管理后台</Link>
              )}
              <button className="logout-btn" onClick={handleLogout}>退出</button>
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" className="auth-link-btn">登录</Link>
              <Link to="/register" className="auth-link-btn register">注册</Link>
            </div>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<ShopPage user={user} token={token} cartOpen={cartOpen} setCartOpen={setCartOpen} setCartCount={setCartCount} navigate={navigate} />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute user={user} allowedRoles={['super_admin', 'sub_admin']}>
              <AdminLayout user={user}>
                <Routes>
                  <Route path="/" element={
                    <div className="admin-page">
                      <h1>管理员后台</h1>
                      <p>欢迎使用管理后台</p>
                    </div>
                  } />
                  <Route path="/products" element={<AdminProducts />} />
                  <Route path="/transactions" element={<AdminTransactions />} />
                  {user?.role === 'super_admin' && (
                    <Route path="/sub-admins" element={<AdminSubAdmins />} />
                  )}
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  )
}

export default App
