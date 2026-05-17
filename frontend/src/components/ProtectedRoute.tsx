import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { User } from '../types/user';

interface ProtectedRouteProps {
  children: ReactNode;
  user: User | null;
  allowedRoles?: string[];
}

export function ProtectedRoute({ children, user, allowedRoles }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: 12 }}>访问被拒绝</h2>
          <p style={{ color: 'var(--text-light)' }}>您没有权限访问此页面</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
