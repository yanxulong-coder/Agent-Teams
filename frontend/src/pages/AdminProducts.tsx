// frontend/src/pages/AdminProducts.tsx
import { useState, useEffect, useCallback } from 'react'
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage,
  deleteProductImage,
  addProductSpec,
  updateProductSpec,
  deleteProductSpec,
  getProductImages,
  getProductSpecs,
  uploadProductImage,
} from '../api/adminApi'

interface Product {
  id: number
  name: string
  category: string
  price: number
  stock: number
  created_at: string
}

interface ProductImage {
  id: number
  image_url: string
  is_primary: boolean
  sort_order: number
}

interface ProductSpec {
  id: number
  spec_name: string
  spec_value: string
  sort_order: number
}

interface FormData {
  name: string
  category: string
  price: string
  stock: string
  description: string
}

const CATEGORIES = ['数码配件', '电脑外设', '智能穿戴', '智能家居', '手机通讯']

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
]

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<FormData>({
    name: '',
    category: CATEGORIES[0],
    price: '',
    stock: '100',
    description: '',
  })
  const [images, setImages] = useState<ProductImage[]>([])
  const [specs, setSpecs] = useState<ProductSpec[]>([])
  const [newSpecName, setNewSpecName] = useState('')
  const [newSpecValue, setNewSpecValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [pendingFiles, setPendingFiles] = useState<File[]>([])

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getAdminProducts({
        q: searchQuery || undefined,
        category: filterCategory || undefined,
        page: currentPage,
        size: 20,
      })
      if (res.code === 0) {
        setProducts(res.data.items)
        setTotalPages(Math.ceil(res.data.total / 20))
      }
    } catch (err) {
      setError('获取商品列表失败')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, filterCategory, currentPage])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleSubmit = async () => {
    try {
      setError(null)
      const productData = {
        name: formData.name,
        category: formData.category,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 100,
        description: formData.description,
      }

      if (!productData.name || !productData.price) {
        setError('商品名称和价格不能为空')
        return
      }

      if (editingId) {
        const res = await updateProduct(editingId, productData)
        if (res.code === 0) {
          setShowModal(false)
          fetchProducts()
        } else {
          setError(res.message)
        }
      } else {
        const res = await createProduct(productData)
        if (res.code === 0) {
          setShowModal(false)
          fetchProducts()
        } else {
          setError(res.message)
        }
      }
    } catch (err) {
      setError('操作失败，请重试')
    }
  }

  const handleEdit = async (product: Product) => {
    setEditingId(product.id)
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      description: '',
    })
    setShowModal(true)

    // 加载商品图片和参数
    try {
      const [imagesRes, specsRes] = await Promise.all([
        getProductImages(product.id),
        getProductSpecs(product.id),
      ])
      if (imagesRes.code === 0) setImages(imagesRes.data)
      if (specsRes.code === 0) setSpecs(specsRes.data)
    } catch {
      setError('加载商品详情失败')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除该商品吗？')) return
    try {
      const res = await deleteProduct(id)
      if (res.code === 0) {
        fetchProducts()
      } else {
        setError(res.message)
      }
    } catch (err) {
      setError('删除失败，请重试')
    }
  }

  const handleDeleteImage = async (imageId: number) => {
    if (!editingId) return
    try {
      const res = await deleteProductImage(editingId, imageId)
      if (res.code === 0) {
        setImages(images.filter((img) => img.id !== imageId))
      }
    } catch (err) {
      setError('删除图片失败')
    }
  }

  const handleAddSpec = async () => {
    if (!editingId || !newSpecName || !newSpecValue) return
    try {
      const res = await addProductSpec(editingId, {
        spec_name: newSpecName,
        spec_value: newSpecValue,
      })
      if (res.code === 0) {
        setSpecs([...specs, res.data])
        setNewSpecName('')
        setNewSpecValue('')
      }
    } catch (err) {
      setError('添加参数失败')
    }
  }

  const handleDeleteSpec = async (specId: number) => {
    if (!editingId) return
    try {
      const res = await deleteProductSpec(editingId, specId)
      if (res.code === 0) {
        setSpecs(specs.filter((spec) => spec.id !== specId))
      }
    } catch (err) {
      setError('删除参数失败')
    }
  }

  const openCreateModal = () => {
    setEditingId(null)
    setFormData({
      name: '',
      category: CATEGORIES[0],
      price: '',
      stock: '100',
      description: '',
    })
    setImages([])
    setSpecs([])
    setImagePreviews([])
    setPendingFiles([])
    setShowModal(true)
  }

  const handleImageSelect = (files: FileList | null) => {
    if (!files) return

    const newFiles = Array.from(files)
    setPendingFiles(prev => [...prev, ...newFiles])

    // 生成预览URL
    newFiles.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string])
      }
      reader.readAsDataURL(file)
    })
  }

  const handleRemovePendingImage = (index: number) => {
    setPendingFiles(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const handleUploadPendingImages = async () => {
    if (!editingId || pendingFiles.length === 0) return

    try {
      for (const file of pendingFiles) {
        const res = await uploadProductImage(editingId, file, images.length === 0)
        if (res.code === 0) {
          setImages(prev => [...prev, res.data])
        }
      }
      // 清空待上传列表
      setPendingFiles([])
      setImagePreviews([])
    } catch {
      setError('上传图片失败')
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>商品管理</h1>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + 创建商品
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <div className="admin-filters">
        <input
          type="text"
          placeholder="搜索商品..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="filter-select"
        >
          <option value="">全部分类</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>商品名称</th>
                  <th>分类</th>
                  <th>价格</th>
                  <th>库存</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>
                      <span className="category-tag">{product.category}</span>
                    </td>
                    <td>¥{product.price.toFixed(2)}</td>
                    <td>{product.stock}</td>
                    <td>{new Date(product.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn btn-sm" onClick={() => handleEdit(product)}>
                          编辑
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(product.id)}>
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                上一页
              </button>
              <span className="page-info">
                第 {currentPage} / {totalPages} 页
              </span>
              <button
                className="btn btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="modal-overlay open">
          <div className="modal modal-large">
            <div className="modal-header">
              <h2>{editingId ? '编辑商品' : '创建商品'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>商品名称 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="请输入商品名称"
                  />
                </div>
                <div className="form-group">
                  <label>分类 *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>价格 *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
                <div className="form-group">
                  <label>库存</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="100"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="请输入商品描述"
                  rows={3}
                />
              </div>

              <div className="form-section">
                <h3>商品图片</h3>
                {/* 现有图片（编辑模式） */}
                {editingId && (
                  <div className="image-list">
                    {images.map((img) => (
                      <div key={img.id} className="image-item">
                        <img
                          src={img.image_url}
                          alt="商品图片"
                          className="image-preview-img"
                        />
                        {img.is_primary && <span className="primary-badge">主图</span>}
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteImage(img.id)}
                        >
                          删除
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* 新上传图片预览 */}
                {imagePreviews.length > 0 && (
                  <div className="image-preview-grid">
                    {imagePreviews.map((preview, idx) => (
                      <div key={`preview-${idx}`} className="image-preview-item">
                        <img src={preview} alt={`新图片${idx + 1}`} />
                        <button
                          type="button"
                          className="remove-preview-btn"
                          onClick={() => handleRemovePendingImage(idx)}
                        >
                          ×
                        </button>
                        <span className="new-badge">新</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="add-image-form">
                  <label className="btn btn-sm upload-btn">
                    选择图片
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleImageSelect(e.target.files)}
                    />
                  </label>
                  {editingId && pendingFiles.length > 0 && (
                    <button className="btn btn-sm btn-primary" onClick={handleUploadPendingImages}>
                      上传 {pendingFiles.length} 张图片
                    </button>
                  )}
                </div>
              </div>

              <div className="form-section">
                <h3>商品参数</h3>
                <div className="spec-list">
                  {specs.map((spec) => (
                    <div key={spec.id} className="spec-item">
                      <span className="spec-name">{spec.spec_name}</span>
                      <span className="spec-value">{spec.spec_value}</span>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteSpec(spec.id)}
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>
                <div className="add-spec-form">
                  <input
                    type="text"
                    value={newSpecName}
                    onChange={(e) => setNewSpecName(e.target.value)}
                    placeholder="参数名"
                  />
                  <input
                    type="text"
                    value={newSpecValue}
                    onChange={(e) => setNewSpecValue(e.target.value)}
                    placeholder="参数值"
                  />
                  <button className="btn btn-sm" onClick={handleAddSpec}>
                    添加参数
                  </button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                {editingId ? '保存' : '创建'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
