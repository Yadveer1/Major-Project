import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute, PublicOnlyRoute } from './RoleRoute';
import { useAuthStore } from '@/stores/authStore';
import { Skeleton } from '@/components/ui/Skeleton';

// Public Pages (Lazy Loaded)
const LandingPage = lazy(() => import('@/pages/public/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('@/pages/public/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/public/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/public/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyCertificatePage = lazy(() => import('@/pages/public/VerifyCertificatePage').then((m) => ({ default: m.VerifyCertificatePage })));
const UnauthorizedPage = lazy(() => import('@/pages/public/UnauthorizedPage').then((m) => ({ default: m.UnauthorizedPage })));
const NotFoundPage = lazy(() => import('@/pages/public/UnauthorizedPage').then((m) => ({ default: m.NotFoundPage })));

// Dashboards (Lazy Loaded)
const StudentDashboard = lazy(() => import('@/pages/dashboard/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const StaffDashboard = lazy(() => import('@/pages/dashboard/StaffDashboard').then((m) => ({ default: m.StaffDashboard })));
const HodDashboard = lazy(() => import('@/pages/dashboard/HodDashboard').then((m) => ({ default: m.HodDashboard })));
const AdminDashboard = lazy(() => import('@/pages/dashboard/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const ClubDashboard = lazy(() => import('@/pages/dashboard/ClubDashboard').then((m) => ({ default: m.ClubDashboard })));

// Feature Pages (Lazy Loaded)
const ComplaintsListPage = lazy(() => import('@/pages/complaints/ComplaintsListPage').then((m) => ({ default: m.ComplaintsListPage })));
const ComplaintDetailsPage = lazy(() => import('@/pages/complaints/ComplaintDetailsPage').then((m) => ({ default: m.ComplaintDetailsPage })));
const ServiceRequestsPage = lazy(() => import('@/pages/service-requests/ServiceRequestsPage').then((m) => ({ default: m.ServiceRequestsPage })));
const ServiceRequestDetailsPage = lazy(() => import('@/pages/service-requests/ServiceRequestDetailsPage').then((m) => ({ default: m.ServiceRequestDetailsPage })));
const FacilitiesPage = lazy(() => import('@/pages/facilities/FacilitiesPage').then((m) => ({ default: m.FacilitiesPage })));
const BookingsPage = lazy(() => import('@/pages/bookings/BookingsPage').then((m) => ({ default: m.BookingsPage })));
const EventsPage = lazy(() => import('@/pages/events/EventsPage').then((m) => ({ default: m.EventsPage })));
const EventDetailsPage = lazy(() => import('@/pages/events/EventDetailsPage').then((m) => ({ default: m.EventDetailsPage })));
const CertificatesPage = lazy(() => import('@/pages/certificates/CertificatesPage').then((m) => ({ default: m.CertificatesPage })));
const ClubsPage = lazy(() => import('@/pages/clubs/ClubsPage').then((m) => ({ default: m.ClubsPage })));
const ClubDetailsPage = lazy(() => import('@/pages/clubs/ClubDetailsPage').then((m) => ({ default: m.ClubDetailsPage })));
const NoticesPage = lazy(() => import('@/pages/notices/NoticesPage').then((m) => ({ default: m.NoticesPage })));
const LostFoundPage = lazy(() => import('@/pages/lost-found/LostFoundPage').then((m) => ({ default: m.LostFoundPage })));
const AnalyticsPage = lazy(() => import('@/pages/admin/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
const AuditLogsPage = lazy(() => import('@/pages/admin/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })));
const UsersManagementPage = lazy(() => import('@/pages/admin/UsersManagementPage').then((m) => ({ default: m.UsersManagementPage })));
const DepartmentsPage = lazy(() => import('@/pages/admin/DepartmentsPage').then((m) => ({ default: m.DepartmentsPage })));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage').then((m) => ({ default: m.ProfilePage })));

function RouteLoadingFallback() {
  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="h-4 w-1/2" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    </div>
  );
}

function DashboardRedirector() {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;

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

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        {/* 1. Public Layout Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/verify-certificate/:certificateNumber" element={<VerifyCertificatePage />} />
        </Route>

        {/* 2. Authentication Flow (Public Only) */}
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        {/* 3. Authenticated App Layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Default entry */}
            <Route path="/dashboard" element={<DashboardRedirector />} />
            <Route path="/profile" element={<ProfilePage />} />

            {/* Student Hub */}
            <Route path="/student/dashboard" element={<StudentDashboard />} />

            {/* Staff Workdesk */}
            <Route element={<RoleRoute allowedRoles={['STAFF', 'ADMIN', 'SUPER_ADMIN', 'HOD']} />}>
              <Route path="/staff/dashboard" element={<StaffDashboard />} />
            </Route>

            {/* Club Coordinator */}
            <Route element={<RoleRoute allowedRoles={['CLUB_COORDINATOR', 'ADMIN', 'SUPER_ADMIN']} />}>
              <Route path="/club/dashboard" element={<ClubDashboard />} />
            </Route>

            {/* HOD Console */}
            <Route element={<RoleRoute allowedRoles={['HOD', 'ADMIN', 'SUPER_ADMIN']} />}>
              <Route path="/hod/dashboard" element={<HodDashboard />} />
            </Route>

            {/* Admin Console */}
            <Route element={<RoleRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/complaints" element={<ComplaintsListPage />} />
              <Route path="/admin/users" element={<UsersManagementPage />} />
              <Route path="/admin/departments" element={<DepartmentsPage />} />
              <Route path="/admin/analytics" element={<AnalyticsPage />} />
              <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
            </Route>

            {/* Shared Operational Modules */}
            <Route path="/complaints" element={<ComplaintsListPage />} />
            <Route path="/complaints/:id" element={<ComplaintDetailsPage />} />

            <Route path="/requests" element={<ServiceRequestsPage />} />
            <Route path="/requests/:id" element={<ServiceRequestDetailsPage />} />

            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />

            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />

            <Route path="/certificates" element={<CertificatesPage />} />

            <Route path="/clubs" element={<ClubsPage />} />
            <Route path="/clubs/:id" element={<ClubDetailsPage />} />

            <Route path="/notices" element={<NoticesPage />} />
            <Route path="/lost-found" element={<LostFoundPage />} />
          </Route>
        </Route>

        {/* 4. Error pages */}
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
