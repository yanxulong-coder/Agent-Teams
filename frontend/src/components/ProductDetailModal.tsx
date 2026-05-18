import { useState, useEffect, useCallback } from 'react';
import type { ProductDetail } from '../types/product';
import type { ProductImage, ProductSpec, Review } from '../types/productDetail';
import type { User } from '../types/user';
import { getProductImages, getProductSpecs, getProductReviews, postReview } from '../api/productDetailApi';
import { ImageCarousel } from './ImageCarousel';
import { StarRating } from './StarRating';

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

interface ProductDetailModalProps {
  product: ProductDetail | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (productId: number, quantity: number) => void;
  user?: User | null;
  token?: string | null;
}

export function ProductDetailModal({ product, open, onClose, onAddToCart, user, token }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [specs, setSpecs] = useState<ProductSpec[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');

  const loadDetailData = useCallback(async (productId: number) => {
    try {
      const [imgRes, specRes, revRes] = await Promise.all([
        getProductImages(productId),
        getProductSpecs(productId),
        getProductReviews(productId, 1, 10),
      ]);
      if (imgRes.code === 0) setImages(imgRes.data);
      if (specRes.code === 0) setSpecs(specRes.data);
      if (revRes.code === 0) {
        setReviews(revRes.data.items);
        setReviewTotal(revRes.data.total);
        setReviewPage(1);
      }
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    if (product && open) {
      setQuantity(1);
      setReviewRating(5);
      setReviewContent('');
      setActiveTab('specs');
      loadDetailData(product.id);
    }
  }, [product, open, loadDetailData]);

  if (!product) return null;

  const gradient = product.image_url || GRADIENTS[product.id % GRADIENTS.length];

  const handleAdd = () => {
    onAddToCart(product.id, quantity);
    setQuantity(1);
    onClose();
  };

  const handleLoadMoreReviews = async () => {
    const nextPage = reviewPage + 1;
    try {
      const res = await getProductReviews(product.id, nextPage, 10);
      if (res.code === 0) {
        setReviews((prev) => [...prev, ...res.data.items]);
        setReviewPage(nextPage);
      }
    } catch {
      // silently fail
    }
  };

  const handleSubmitReview = async () => {
    if (!token || !reviewContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await postReview(product.id, { rating: reviewRating, content: reviewContent }, token);
      if (res.code === 0) {
        setReviews((prev) => [res.data, ...prev]);
        setReviewTotal((t) => t + 1);
        setReviewContent('');
        setReviewRating(5);
      }
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  };

  // 内联样式确保弹窗宽度
  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    display: open ? 'flex' : 'none',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  };

  const modalStyle: React.CSSProperties = {
    position: 'relative',
    background: 'white',
    borderRadius: '20px',
    width: '90%',
    maxWidth: '1200px',
    maxHeight: '85vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.25)',
  };

  const topStyle: React.CSSProperties = {
    display: 'flex',
    gap: '32px',
    padding: '28px',
    overflow: 'auto',
  };

  const leftStyle: React.CSSProperties = {
    flex: '0 0 420px',
    minWidth: '300px',
  };

  const rightStyle: React.CSSProperties = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  };

  return (
    <div style={overlayStyle} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={modalStyle}>
        <button className="modal-close" onClick={onClose} aria-label="关闭" style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 10 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div style={topStyle}>
          <div style={leftStyle}>
            <ImageCarousel images={images} productName={product.name} fallbackGradient={gradient} />
          </div>
          <div style={rightStyle}>
            <span className="modal-category">{product.category}</span>
            <h2 className="modal-name">{product.name}</h2>
            <p className="modal-description">{product.description}</p>
            <div className="modal-price">{product.price.toFixed(2)}</div>
            <div className="modal-stock">
              {product.stock > 0 ? (
                <span className="stock-in">有货（库存 {product.stock} 件）</span>
              ) : (
                <span className="stock-out">暂时缺货</span>
              )}
            </div>
            {product.stock > 0 && (
              <div className="modal-quantity">
                <span>数量：</span>
                <button className="qty-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>-</button>
                <span className="qty-value">{quantity}</span>
                <button className="qty-btn" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock}>+</button>
              </div>
            )}
            <div className="modal-actions">
              <button className="modal-add-btn" onClick={handleAdd} disabled={product.stock <= 0}>
                {product.stock > 0 ? '加入购物车' : '暂时缺货'}
              </button>
              <button className="modal-cancel-btn" onClick={onClose}>取消</button>
            </div>
          </div>
        </div>

        <div className="modal-tabs" style={{ padding: '0 28px' }}>
          <button className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`} onClick={() => setActiveTab('specs')}>
            商品参数
          </button>
          <button className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
            用户评价 ({reviewTotal})
          </button>
        </div>

        <div className="modal-tab-content" style={{ padding: '20px 28px 28px' }}>
          {activeTab === 'specs' && (
            <div className="specs-table">
              {specs.length > 0 ? (
                <table>
                  <tbody>
                    {specs.map((spec) => (
                      <tr key={spec.id}>
                        <td className="spec-name">{spec.spec_name}</td>
                        <td className="spec-value">{spec.spec_value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="no-data">暂无参数信息</p>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-section">
              {user && token && (
                <div className="review-form">
                  <h4>发表评价</h4>
                  <div className="review-form-row">
                    <span>评分：</span>
                    <StarRating rating={reviewRating} onChange={setReviewRating} readonly={false} size={22} />
                  </div>
                  <textarea
                    className="review-input"
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    placeholder="分享您的使用体验..."
                    rows={3}
                  />
                  <button
                    className="review-submit"
                    onClick={handleSubmitReview}
                    disabled={submitting || !reviewContent.trim()}
                  >
                    {submitting ? '提交中...' : '提交评价'}
                  </button>
                </div>
              )}

              {reviews.length > 0 ? (
                <>
                  {reviews.map((review) => (
                    <div key={review.id} className="review-item">
                      <div className="review-header">
                        <div className="review-avatar">{review.username.charAt(0)}</div>
                        <div className="review-meta">
                          <span className="review-username">{review.username}</span>
                          <StarRating rating={review.rating} size={14} />
                          <span className="review-time">{new Date(review.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <p className="review-content">{review.content}</p>
                    </div>
                  ))}
                  {reviews.length < reviewTotal && (
                    <button className="load-more-btn" onClick={handleLoadMoreReviews}>
                      加载更多评价
                    </button>
                  )}
                </>
              ) : (
                <p className="no-data">暂无评价</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
