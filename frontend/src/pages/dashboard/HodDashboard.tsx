import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Building,
  AlertCircle,
  FileText,
  Calendar,
  BarChart3,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { complaintApi } from '@/api/complaintApi';
import { serviceRequestApi } from '@/api/serviceRequestApi';
import { bookingApi } from '@/api/facilityApi';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge';
import { formatDate } from '@/utils/formatters';

export function HodDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: complaintsData } = useQuery({
    queryKey: ['hod-complaints'],
    queryFn: async () => {
      const res = await complaintApi.searchComplaints({ page: 0, size: 5 });
      return res.data;
    },
  });

  const { data: bookingsData } = useQuery({
    queryKey: ['hod-bookings'],
    queryFn: async () => {
      const res = await bookingApi.listAllBookings({ page: 0, size: 5, status: 'PENDING' });
      return res.data;
    },
  });

  const departmentComplaints = complaintsData?.content || [];
  const pendingBookings = bookingsData?.content || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-indigo-400">
            Head of Department Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Department Console — {user?.departmentName || 'Computer Science & Engineering'}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Departmental complaints oversight, facility booking authorizations, and student service approvals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => navigate('/admin/analytics')} leftIcon={<BarChart3 className="w-4 h-4" />}>
            Department Analytics
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Active Department Complaints
          </span>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {complaintsData?.totalElements || 0}
          </p>
          <p className="text-xs text-brand-600 font-medium mt-1">SLA monitored</p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Pending Booking Requests
          </span>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {pendingBookings.length}
          </p>
          <p className="text-xs text-amber-600 font-semibold mt-1">Awaiting approval</p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 uppercase">
            Department SLA Compliance
          </span>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">96.8%</p>
          <p className="text-xs text-slate-400 mt-1">Ranked 1st on campus</p>
        </div>
      </div>

      {/* Tables Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Complaints */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Recent Department Complaints</CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/complaints')}>
              View All
            </Button>
          </CardHeader>
          <CardContent>
            {departmentComplaints.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No active complaints in department.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {departmentComplaints.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => navigate(`/complaints/${c.id}`)}
                    className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {c.title}
                      </p>
                      <p className="text-[11px] text-slate-400">{c.reporterName}</p>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bookings Awaiting Decision */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Bookings Requiring Approval</CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/bookings')}>
              Go to Bookings
            </Button>
          </CardHeader>
          <CardContent>
            {pendingBookings.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No pending facility bookings requiring action.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingBookings.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => navigate('/bookings')}
                    className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {b.facility.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        By {b.requester.name} • {formatDate(b.bookingDate)}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
