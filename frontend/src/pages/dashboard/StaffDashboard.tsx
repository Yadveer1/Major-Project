import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { complaintApi } from '@/api/complaintApi';
import { serviceRequestApi } from '@/api/serviceRequestApi';
import { Button } from '@/components/ui/Button';
import { StatusBadge, PriorityBadge, SlaBadge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatDate } from '@/utils/formatters';

export function StaffDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: complaintsData, isLoading } = useQuery({
    queryKey: ['staff-complaints'],
    queryFn: async () => {
      const res = await complaintApi.searchComplaints({ page: 0, size: 10 });
      return res.data;
    },
  });

  const { data: requestsData } = useQuery({
    queryKey: ['staff-requests'],
    queryFn: async () => {
      const res = await serviceRequestApi.searchRequests({ page: 0, size: 5 });
      return res.data;
    },
  });

  const complaints = complaintsData?.content || [];
  const pendingRequests = requestsData?.content || [];

  const urgentCount = complaints.filter(
    (c) => c.priority === 'CRITICAL' || c.priority === 'HIGH'
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-900 text-brand-300 border border-brand-700 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Staff Operations Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Staff Workdesk — {user?.name}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Triage reported grievances, update repair statuses, fulfill service requests, and record event attendance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => navigate('/events')}
            leftIcon={<Calendar className="w-4 h-4" />}
          >
            Attendance QR Console
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Assigned Complaints
            </span>
            <AlertCircle className="w-5 h-5 text-brand-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {complaintsData?.totalElements || 0}
          </p>
          <p className="text-xs text-rose-600 font-semibold mt-1">
            {urgentCount} requiring immediate priority
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Pending Service Requests
            </span>
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {requestsData?.totalElements || 0}
          </p>
          <p className="text-xs text-slate-400 mt-1">Ready for verification & issuance</p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              SLA Health
            </span>
            <Clock className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            94.2%
          </p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">On-time resolution rate</p>
        </div>
      </div>

      {/* Complaints Work Queue */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Assigned Grievances Queue</CardTitle>
          <Button size="sm" variant="outline" onClick={() => navigate('/complaints')}>
            View All Complaints
          </Button>
        </CardHeader>
        <CardContent>
          {complaints.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No pending complaints in your queue.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {complaints.map((c) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/complaints/${c.id}`)}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 rounded-xl px-2 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-600">
                        {c.complaintNumber}
                      </span>
                      <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {c.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Reported by {c.reporterName} • {c.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={c.priority} />
                    <StatusBadge status={c.status} />
                    <SlaBadge slaStatus={c.slaStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
