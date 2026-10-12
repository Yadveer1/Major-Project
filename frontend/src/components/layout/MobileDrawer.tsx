import { NavLink } from 'react-router-dom';
import {
  X,
  LayoutDashboard,
  AlertCircle,
  FileText,
  Building2,
  Calendar,
  Award,
  Bell,
  Users,
  Briefcase,
  HelpCircle,
  BarChart3,
  ShieldAlert,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { RoleBadge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

export function MobileDrawer() {
  const { user } = useAuthStore();
  const { mobileDrawerOpen, setMobileDrawerOpen } = useUIStore();

  if (!mobileDrawerOpen) return null;

  const role = user?.role || 'STUDENT';

  const getNavItems = () => {
    switch (role) {
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return [
          { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
          { label: 'Complaints', path: '/admin/complaints', icon: AlertCircle },
          { label: 'Service Requests', path: '/requests', icon: FileText },
          { label: 'Facilities & Bookings', path: '/bookings', icon: Building2 },
          { label: 'Events & Attendance', path: '/events', icon: Calendar },
          { label: 'Certificates', path: '/certificates', icon: Award },
          { label: 'Club Registry', path: '/clubs', icon: Briefcase },
          { label: 'User Directory', path: '/admin/users', icon: Users },
          { label: 'Departments', path: '/admin/departments', icon: Layers },
          { label: 'Notice Bulletin', path: '/notices', icon: Bell },
          { label: 'Lost & Found', path: '/lost-found', icon: HelpCircle },
          { label: 'Campus Analytics', path: '/admin/analytics', icon: BarChart3 },
          { label: 'Security & Audit', path: '/admin/audit-logs', icon: ShieldAlert },
        ];
      case 'HOD':
        return [
          { label: 'Department Overview', path: '/hod/dashboard', icon: LayoutDashboard },
          { label: 'Complaints', path: '/complaints', icon: AlertCircle },
          { label: 'Service Requests', path: '/requests', icon: FileText },
          { label: 'Facilities', path: '/facilities', icon: Building2 },
          { label: 'Bookings Approval', path: '/bookings', icon: Calendar },
          { label: 'Notice Board', path: '/notices', icon: Bell },
          { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
        ];
      case 'STAFF':
        return [
          { label: 'Staff Workdesk', path: '/staff/dashboard', icon: LayoutDashboard },
          { label: 'Assigned Complaints', path: '/complaints', icon: AlertCircle },
          { label: 'Service Requests', path: '/requests', icon: FileText },
          { label: 'Event Attendance QR', path: '/events', icon: Calendar },
          { label: 'Lost & Found Claims', path: '/lost-found', icon: HelpCircle },
        ];
      case 'CLUB_COORDINATOR':
        return [
          { label: 'Club Console', path: '/club/dashboard', icon: LayoutDashboard },
          { label: 'Browse Clubs', path: '/clubs', icon: Briefcase },
          { label: 'Events & Registration', path: '/events', icon: Calendar },
          { label: 'Certificates', path: '/certificates', icon: Award },
          { label: 'Notices', path: '/notices', icon: Bell },
        ];
      case 'STUDENT':
      default:
        return [
          { label: 'Student Hub', path: '/student/dashboard', icon: LayoutDashboard },
          { label: 'My Complaints', path: '/complaints', icon: AlertCircle },
          { label: 'Service Requests', path: '/requests', icon: FileText },
          { label: 'Campus Facilities', path: '/facilities', icon: Building2 },
          { label: 'My Bookings', path: '/bookings', icon: Calendar },
          { label: 'Explore Events', path: '/events', icon: Calendar },
          { label: 'My Certificates', path: '/certificates', icon: Award },
          { label: 'Clubs & Societies', path: '/clubs', icon: Briefcase },
          { label: 'Lost & Found', path: '/lost-found', icon: HelpCircle },
          { label: 'Notice Bulletin', path: '/notices', icon: Bell },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={() => setMobileDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <div className="relative w-72 max-w-[80vw] bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10 animate-slide-in">
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-lg">
              U
            </div>
            <span className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              UniNexa <Sparkles className="w-3.5 h-3.5 text-tangerine-500" />
            </span>
          </div>
          <button
            onClick={() => setMobileDrawerOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user && (
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.name}</p>
            <div className="mt-1.5">
              <RoleBadge role={user.role} />
            </div>
          </div>
        )}

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileDrawerOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800'
                  )
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
