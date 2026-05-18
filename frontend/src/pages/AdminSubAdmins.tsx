// frontend/src/pages/AdminSubAdmins.tsx
import { useState, useEffect, useCallback } from 'react'
import { getSubAdmins, createSubAdmin, updateSubAdmin, deleteSubAdmin } from '../api/adminApi'

interface SubAdmin {
  id: number
  username: string
  email?: string
  phone?: string
  is_active: boolean
  created_at: string
}

interface FormData {
  username: string
  password: string
  email: string
  phone: string
}

export function AdminSubAdmins() {
  const [subAdmins, setSubAdmins] = useState<SubAdmin[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState<FormData>({
    username: '',
    password: '',
    email: '',
    phone: '',
  })
  const [error, setError] = useState<string | null>(null)

  const fetchSubAdmins = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getSubAdmins()
      if (res.code === 0) {
        setSubAdmins(res.data)
      }
    } catch (err) {
      setError('获取子管理员列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSubAdmins()
  }, [fetchSubAdmins])

  const handleSubmit = async () => {
    try {
      setError(null)
      if (editingId) {
        // 编辑模式
        const updateData: any = {}
        if (formData.password) updateData.password = formData.password
        if (formData.email) updateData.email = formData.email
        if (formData.phone) updateData.phone = formData.phone

        const res = await updateSubAdmin(editingId, updateData)
        if (res.code === 0) {
          setShowModal(false)
          setEditingId(null)
          fetchSubAdmins()
        } else {
          setError(res.message)
        }
      } else {
        // 创建模式
        if (!formData.username || !formData.password) {
          setError('用户名和密码不能为空')
          return
        }
        const res = await createSubAdmin(formData)
        if (res.code === 0) {
          setShowModal(false)
          fetchSubAdmins()
        } else {
          setError(res.message)
        }
      }
    } catch (err) {
      setError('操作失败，请重试')
    }
  }

  const handleEdit = (subAdmin: SubAdmin) => {
    setEditingId(subAdmin.id)
    setFormData({
      username: subAdmin.username,
      password: '',
      email: subAdmin.email || '',
      phone: subAdmin.phone || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除该子管理员吗？')) return
    try {
      const res = await deleteSubAdmin(id)
      if (res.code === 0) {
        fetchSubAdmins()
      } else {
        setError(res.message)
      }
    } catch (err) {
      setError('删除失败，请重试')
    }
  }

  const handleToggleStatus = async (subAdmin: SubAdmin) => {
    try {
      const res = await updateSubAdmin(subAdmin.id, { is_active: !subAdmin.is_active })
      if (res.code === 0) {
        fetchSubAdmins()
      } else {
        setError(res.message)
      }
    } catch (err) {
      setError('操作失败，请重试')
    }
  }

  const openCreateModal = () => {
    setEditingId(null)
    setFormData({ username: '', password: '', email: '', phone: '' })
    setShowModal(true)
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>子管理员管理</h1>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + 创建子管理员
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>用户名</th>
                <th>邮箱</th>
                <th>手机号</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {subAdmins.map((subAdmin, index) => (
                <tr key={subAdmin.id}>
                  <td>{index + 1}</td>
                  <td>{subAdmin.username}</td>
                  <td>{subAdmin.email || '-'}</td>
                  <td>{subAdmin.phone || '-'}</td>
                  <td>
                    <span className={`status-badge ${subAdmin.is_active ? 'active' : 'inactive'}`}>
                      {subAdmin.is_active ? '启用' : '禁用'}
                    </span>
                  </td>
                  <td>{new Date(subAdmin.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn btn-sm" onClick={() => handleEdit(subAdmin)}>
                        编辑
                      </button>
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => handleToggleStatus(subAdmin)}
                      >
                        {subAdmin.is_active ? '禁用' : '启用'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(subAdmin.id)}>
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay open">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingId ? '编辑子管理员' : '创建子管理员'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>用户名 *</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  disabled={!!editingId}
                  placeholder="请输入用户名"
                />
              </div>
              <div className="form-group">
                <label>密码 {editingId ? '(留空则不修改)' : '*'}</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={editingId ? '留空则不修改' : '请输入密码'}
                />
              </div>
              <div className="form-group">
                <label>邮箱</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="请输入邮箱（可选）"
                />
              </div>
              <div className="form-group">
                <label>手机号</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="请输入手机号（可选）"
                />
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
