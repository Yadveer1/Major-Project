import { NavLink } from 'react-router-dom';
import {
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
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { RoleBadge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

export function Sidebar() {
  const { user } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  const role = user?.role || 'STUDENT';

  const getNavItems = (): NavItem[] => {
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
    <aside
      className={cn(
        'hidden md:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 z-30 shrink-0 h-screen sticky top-0',
        sidebarCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 to-brand-500 text-white flex items-center justify-center font-bold text-lg shadow-md shrink-0">
            U
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-base tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                UniNexa <Sparkles className="w-3.5 h-3.5 text-tangerine-500 shrink-0" />
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                Smart Operations
              </span>
            </div>
          )}
        </div>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Role Indicator Card */}
      {!sidebarCollapsed && user && (
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
            {user.name}
          </p>
          <div className="flex items-center justify-between mt-1">
            <RoleBadge role={user.role} />
            {user.departmentName && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[100px]">
                {user.departmentName}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={sidebarCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
                )
              }
            >
              <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-105" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Branding */}
      {!sidebarCollapsed && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>UniNexa v2.4</span>
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-950" title="Online" />
        </div>
      )}
    </aside>
  );
}
