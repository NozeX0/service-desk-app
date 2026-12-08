import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

export function Guard({ allowedRoles }: { allowedRoles?: UserRole[] }) {
  const { token, user, loading } = useAuth();

  if (loading) {
    return <div className="card">Перевірка доступу...</div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/requests" replace />;
  }

  return <Outlet />;
}
