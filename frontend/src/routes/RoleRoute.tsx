import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { RoleType } from '@/types/auth';

interface RoleRouteProps {
  allowedRoles: RoleType[];
}

export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If user role is SUPER_ADMIN, they have access to all admin-level routes
  const hasRole =
    allowedRoles.includes(user.role) ||
    (user.role === 'SUPER_ADMIN' && allowedRoles.includes('ADMIN'));

  if (!hasRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) return null;

  if (isAuthenticated && user) {
    switch (user.role) {
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return <Navigate to="/admin/dashboard" replace />;
      case 'HOD':
        return <Navigate to="/hod/dashboard" replace />;
      case 'STAFF':
        return <Navigate to="/staff/dashboard" replace />;
      case 'CLUB_COORDINATOR':
        return <Navigate to="/club/dashboard" replace />;
      case 'STUDENT':
      default:
        return <Navigate to="/student/dashboard" replace />;
    }
  }

  return <Outlet />;
}
