// frontend/src/components/AdminLayout.tsx
import { Link, useLocation } from 'react-router-dom'
import type { User } from '../types/user'

interface AdminLayoutProps {
  user: User | null
  children: React.ReactNode
}

export function AdminLayout({ user, children }: AdminLayoutProps) {
  const location = useLocation()

  const isActive = (path: string) => {
    if (path === '/admin' && location.pathname === '/admin') return true
    if (path !== '/admin' && location.pathname.startsWith(path)) return true
    return false
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>管理后台</h2>
        </div>
        <nav className="admin-nav">
          <Link
            to="/admin"
            className={`admin-nav-item ${isActive('/admin') && location.pathname === '/admin' ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            仪表盘
          </Link>
          <Link
            to="/admin/products"
            className={`admin-nav-item ${isActive('/admin/products') ? 'active' : ''}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            商品管理
          </Link>
          {user?.role === 'super_admin' && (
            <Link
              to="/admin/sub-admins"
              className={`admin-nav-item ${isActive('/admin/sub-admins') ? 'active' : ''}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              子管理员管理
            </Link>
          )}
        </nav>
      </aside>
      <main className="admin-main">
        {children}
      </main>
    </div>
  )
}
