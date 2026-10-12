import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  AlertCircle,
  FileText,
  Calendar,
  Building2,
  Briefcase,
  BarChart3,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Layers,
  Sparkles,
} from 'lucide-react';
import { analyticsApi } from '@/api/analyticsApi';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { CardSkeleton } from '@/components/ui/Skeleton';

export function AdminDashboard() {
  const navigate = useNavigate();

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['admin-dashboard-summary'],
    queryFn: async () => {
      const res = await analyticsApi.getDashboardSummary();
      return res.data;
    },
  });

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-900 text-brand-300 border border-brand-700 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Institution Operations Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            UniNexa Executive Dashboard
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Live campus operations telemetry, institutional user directory, SLA health, and security audit telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => navigate('/admin/analytics')}
            leftIcon={<BarChart3 className="w-4 h-4" />}
          >
            Analytics & Reports
          </Button>
          <Button
            variant="outline"
            className="border-slate-700 text-slate-200 hover:bg-slate-800"
            onClick={() => navigate('/admin/audit-logs')}
            leftIcon={<ShieldAlert className="w-4 h-4" />}
          >
            Audit Logs
          </Button>
        </div>
      </div>

      {/* Top Metrics Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div
            onClick={() => navigate('/admin/users')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Users
              </span>
              <Users className="w-5 h-5 text-brand-600" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
              {metrics?.totalUsers ?? '—'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1 group-hover:text-brand-600 flex items-center gap-1">
              <span>Manage directory</span>
              <ArrowRight className="w-3 h-3" />
            </p>
          </div>

          <div
            onClick={() => navigate('/admin/complaints')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Open Complaints
              </span>
              <AlertCircle className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
              {metrics?.openComplaints ?? '—'}
            </p>
            <p className="text-[11px] text-rose-500 font-semibold mt-1">
              {metrics?.overdueComplaints ?? 0} overdue / escalated
            </p>
          </div>

          <div
            onClick={() => navigate('/requests')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Service Requests
              </span>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
              {metrics?.pendingRequests ?? '—'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Pending fulfillment</p>
          </div>

          <div
            onClick={() => navigate('/bookings')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Facility Utilization
              </span>
              <Building2 className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-extrabold text-emerald-600 mt-2">
              {metrics?.facilityUtilizationRate !== undefined ? `${metrics.facilityUtilizationRate}%` : '68%'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Active booking load</p>
          </div>
        </div>
      )}

      {/* Operational Modules Navigation Cards */}
      <div>
        <h2 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-3">
          Administrative Zones
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            onClick={() => navigate('/admin/complaints')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 transition-all cursor-pointer group"
          >
            <AlertCircle className="w-6 h-6 text-rose-500 mb-2" />
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors">
              Complaints & SLA Triage
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Assign staff technicians, monitor SLA deadlines, review repair notes, and resolve grievances.
            </p>
          </div>

          <div
            onClick={() => navigate('/admin/users')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 transition-all cursor-pointer group"
          >
            <Users className="w-6 h-6 text-brand-600 mb-2" />
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors">
              User Directory & RBAC
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Manage accounts, assign roles across 7 levels, assign departments, and suspend credentials.
            </p>
          </div>

          <div
            onClick={() => navigate('/admin/departments')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 transition-all cursor-pointer group"
          >
            <Layers className="w-6 h-6 text-indigo-500 mb-2" />
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors">
              Academic Departments
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Configure university faculties, assign department heads (HOD), and manage member rosters.
            </p>
          </div>

          <div
            onClick={() => navigate('/bookings')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 transition-all cursor-pointer group"
          >
            <Building2 className="w-6 h-6 text-emerald-500 mb-2" />
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors">
              Venues & Bookings
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Approve or decline venue reservations, inspect conflicting slots, and maintain infrastructure.
            </p>
          </div>

          <div
            onClick={() => navigate('/admin/analytics')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 transition-all cursor-pointer group"
          >
            <BarChart3 className="w-6 h-6 text-purple-500 mb-2" />
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors">
              Institution Analytics
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Interactive charts on resolution velocity, SLA breaches by department, and event participation.
            </p>
          </div>

          <div
            onClick={() => navigate('/admin/audit-logs')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500/50 transition-all cursor-pointer group"
          >
            <ShieldAlert className="w-6 h-6 text-amber-500 mb-2" />
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors">
              Security Audit Logs
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Inspect immutable audit trail of role alterations, status overrides, and administrative actions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
