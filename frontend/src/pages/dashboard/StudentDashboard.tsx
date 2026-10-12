import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  FileText,
  Calendar,
  Award,
  Building2,
  Plus,
  ArrowRight,
  Clock,
  Sparkles,
  HelpCircle,
  Bell,
  MapPin,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { complaintApi } from '@/api/complaintApi';
import { serviceRequestApi } from '@/api/serviceRequestApi';
import { eventApi } from '@/api/eventApi';
import { certificateApi } from '@/api/certificateApi';
import { noticeApi } from '@/api/noticeApi';
import { Button } from '@/components/ui/Button';
import { StatusBadge, PriorityBadge, SlaBadge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { CreateComplaintModal } from '@/features/complaints/CreateComplaintModal';
import { formatDate, formatTime } from '@/utils/formatters';

export function StudentDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);

  // Queries
  const { data: complaintsData, isLoading: complaintsLoading } = useQuery({
    queryKey: ['complaints-student-dashboard'],
    queryFn: async () => {
      const res = await complaintApi.searchComplaints({ page: 0, size: 5 });
      return res.data;
    },
  });

  const { data: requestsData } = useQuery({
    queryKey: ['requests-student-dashboard'],
    queryFn: async () => {
      const res = await serviceRequestApi.searchRequests({ page: 0, size: 5 });
      return res.data;
    },
  });

  const { data: eventsData } = useQuery({
    queryKey: ['events-student-dashboard'],
    queryFn: async () => {
      const res = await eventApi.listEvents(0, 3);
      return res.data;
    },
  });

  const { data: rawCerts } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: async () => {
      const res = await certificateApi.getMyCertificates();
      return res.data || [];
    },
  });

  const { data: rawNotices } = useQuery({
    queryKey: ['notices'],
    queryFn: async () => {
      const res = await noticeApi.getNotices();
      return res.data || [];
    },
  });

  const certs = Array.isArray(rawCerts)
    ? rawCerts
    : Array.isArray((rawCerts as any)?.content)
    ? (rawCerts as any).content
    : [];

  const notices = Array.isArray(rawNotices)
    ? rawNotices
    : Array.isArray((rawNotices as any)?.content)
    ? (rawNotices as any).content
    : [];

  const recentComplaints = Array.isArray(complaintsData?.content) ? complaintsData.content : [];
  const openComplaintsCount = complaintsData?.totalElements || 0;
  const pendingRequestsCount = requestsData?.totalElements || 0;
  const upcomingEvents = Array.isArray(eventsData?.content) ? eventsData.content : [];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-600 via-brand-700 to-emerald-900 text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-tangerine-300" />
            <span>Smart Student Workspace</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-brand-100 text-xs sm:text-sm max-w-xl">
            Track your open complaints, book university facilities, view notices, and manage your digital campus credentials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            className="bg-tangerine-500 hover:bg-tangerine-600 text-slate-950 font-semibold border-none shadow-md"
            onClick={() => setIsComplaintModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4 text-slate-950" />}
          >
            Raise Complaint
          </Button>
          <Button
            variant="outline"
            className="border-white/40 text-white hover:bg-white/10"
            onClick={() => navigate('/facilities')}
            leftIcon={<Building2 className="w-4 h-4" />}
          >
            Book Venue
          </Button>
        </div>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div
          onClick={() => navigate('/complaints')}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              My Complaints
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400 flex items-center justify-center font-bold">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {openComplaintsCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 group-hover:text-brand-600">
            <span>View all complaints</span>
            <ArrowRight className="w-3 h-3" />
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
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {pendingRequestsCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 group-hover:text-brand-600">
            <span>Track requests</span>
            <ArrowRight className="w-3 h-3" />
          </p>
        </div>

        <div
          onClick={() => navigate('/events')}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Campus Events
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {eventsData?.totalElements || 0}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 group-hover:text-brand-600">
            <span>Explore activities</span>
            <ArrowRight className="w-3 h-3" />
          </p>
        </div>

        <div
          onClick={() => navigate('/certificates')}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              My Credentials
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-2">
            {certs.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1 group-hover:text-brand-600">
            <span>View certificates</span>
            <ArrowRight className="w-3 h-3" />
          </p>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">
          Quick Operational Shortcuts
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsComplaintModalOpen(true)}
            leftIcon={<AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
          >
            File Complaint
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/requests')}
            leftIcon={<FileText className="w-3.5 h-3.5 text-blue-500" />}
          >
            Apply Service
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/facilities')}
            leftIcon={<Building2 className="w-3.5 h-3.5 text-emerald-500" />}
          >
            Book Venue
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/events')}
            leftIcon={<Calendar className="w-3.5 h-3.5 text-purple-500" />}
          >
            Events & Talks
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/lost-found')}
            leftIcon={<HelpCircle className="w-3.5 h-3.5 text-amber-500" />}
          >
            Lost & Found
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/notices')}
            leftIcon={<Bell className="w-3.5 h-3.5 text-sky-500" />}
          >
            Notice Bulletin
          </Button>
        </div>
      </div>

      {/* Main Split: Recent Complaints & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Complaints */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Recent Complaints & SLA Progress</CardTitle>
              <Link
                to="/complaints"
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {complaintsLoading ? (
                <div className="space-y-3">
                  <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                  <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
                </div>
              ) : recentComplaints.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  You have not raised any complaints yet. Everything looks good!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentComplaints.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => navigate(`/complaints/${c.id}`)}
                      className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 rounded-xl px-2 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-brand-600">
                            {c.complaintNumber}
                          </span>
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                            {c.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{c.location}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <PriorityBadge priority={c.priority} />
                        <StatusBadge status={c.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Upcoming Events & Notices */}
        <div className="space-y-6">
          {/* Upcoming Events */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Upcoming Events</CardTitle>
              <Link
                to="/events"
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Explore
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No upcoming events scheduled.
                </p>
              ) : (
                upcomingEvents.map((e) => (
                  <div
                    key={e.id}
                    onClick={() => navigate(`/events/${e.id}`)}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-500/40 transition-colors cursor-pointer space-y-1.5"
                  >
                    <span className="text-[10px] font-bold uppercase text-brand-600">
                      {e.eventType}
                    </span>
                    <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
                      {e.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(e.eventDate)}</span>
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Bulletin Preview */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Latest Notice</CardTitle>
              <Link
                to="/notices"
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Bulletin
              </Link>
            </CardHeader>
            <CardContent>
              {notices.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No notices on the board.
                </p>
              ) : (
                <div className="space-y-2 text-xs">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    {notices[0].priority}
                  </span>
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                    {notices[0].title}
                  </h4>
                  <p className="text-slate-500 line-clamp-2">{notices[0].content}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Complaint Modal */}
      <CreateComplaintModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
      />
    </div>
  );
}
