import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  QrCode,
  Sparkles,
  ShieldCheck,
  UserCheck,
  AlertCircle,
  FileCheck,
} from 'lucide-react';
import { eventApi } from '@/api/eventApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { formatDate, formatTime } from '@/utils/formatters';
import toast from 'react-hot-toast';

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [studentIdToVerify, setStudentIdToVerify] = useState('');
  const [isVerifyingStudent, setIsVerifyingStudent] = useState(false);

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await eventApi.getEventById(id);
      return res.data;
    },
    enabled: !!id,
  });

  const isOrganizerOrStaff =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'STAFF' ||
    user?.role === 'CLUB_COORDINATOR' ||
    user?.role === 'FACULTY';

  // 1. Registration Mutation
  const registerMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No event ID');
      return eventApi.registerForEvent(id);
    },
    onSuccess: () => {
      toast.success('Successfully registered for this event!');
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Registration failed');
    },
  });

  const cancelRegistrationMutation = useMutation({
    mutationFn: () => eventApi.cancelRegistration(id!),
    onSuccess: () => {
      toast.success('Registration cancelled');
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Cancellation failed'),
  });

  const approveMutation = useMutation({
    mutationFn: () => eventApi.updateStatus(id!, 'APPROVED'),
    onSuccess: () => {
      toast.success('Event approved');
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Event approval failed'),
  });

  // 2. Generate QR Mutation
  const handleOpenAttendanceConsole = async () => {
    if (!id) return;
    try {
      const res = await eventApi.generateQrAttendanceToken(id);
      setQrToken(res.data.qrToken);
      setIsQrModalOpen(true);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to generate attendance token');
    }
  };

  // 3. Verify Attendance Mutation
  const handleVerifyAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !qrToken || !studentIdToVerify) {
      toast.error('Please enter student ID to verify');
      return;
    }

    setIsVerifyingStudent(true);
    try {
      await eventApi.verifyAttendance(id, {
        qrToken,
        studentId: Number(studentIdToVerify),
      });
      toast.success(`Attendance recorded for student ID ${studentIdToVerify}!`);
      setStudentIdToVerify('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Attendance verification failed');
    } finally {
      setIsVerifyingStudent(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 w-1/4 rounded-md" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold">Event Not Found</h2>
        <Link to="/events" className="inline-block mt-4">
          <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Events
          </Button>
        </Link>
      </div>
    );
  }

  const seatsLeft = Math.max(0, event.capacity - (event.registeredCount || 0));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {['ADMIN', 'SUPER_ADMIN', 'HOD'].includes(user?.role || '') && event.status === 'PENDING_APPROVAL' && <Button onClick={() => approveMutation.mutate()} isLoading={approveMutation.isPending}>Approve Event</Button>}
          <Link
            to="/events"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="brand">{event.eventType}</Badge>
              <Badge variant="success">{event.status}</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {event.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isOrganizerOrStaff && (
            <Button
              variant="outline"
              onClick={handleOpenAttendanceConsole}
              leftIcon={<QrCode className="w-4 h-4" />}
            >
              Attendance Console
            </Button>
          )}

          {event.isRegistered ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Registered</span>
              <Button size="sm" variant="outline" onClick={() => cancelRegistrationMutation.mutate()} isLoading={cancelRegistrationMutation.isPending}>Cancel</Button>
            </div>
          ) : (
            <Button
              onClick={() => registerMutation.mutate()}
              isLoading={registerMutation.isPending}
              disabled={seatsLeft === 0 || !['APPROVED', 'PUBLISHED', 'ONGOING'].includes(event.status)}
            >
              {seatsLeft === 0 ? 'Capacity Full' : 'Register for Event'}
            </Button>
          )}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>About This Event</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {event.description}
              </p>

              {event.rules && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs uppercase font-semibold text-slate-400 tracking-wider mb-2">
                    Event Guidelines & Rules
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                    {event.rules}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Credential & Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-3">
                <FileCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Digital Certificate Issued Upon Attendance
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    Attending students verified through the attendance console automatically receive verifiable institutional certificates in their portal.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Col */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Event Schedule & Venue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs">
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-brand-600 shrink-0" />
                <div>
                  <span className="text-slate-400">Date</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatDate(event.eventDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Clock className="w-4 h-4 text-brand-600 shrink-0" />
                <div>
                  <span className="text-slate-400">Time</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatTime(event.startTime)} - {formatTime(event.endTime)}
                  </p>
                </div>
              </div>

              {event.venue && (
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                  <div>
                    <span className="text-slate-400">Venue</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {event.venue}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Users className="w-4 h-4 text-brand-600 shrink-0" />
                <div>
                  <span className="text-slate-400">Capacity & Registrations</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {event.registeredCount || 0} registered / {event.capacity} total
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Organized By</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {event.organizerName}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* QR Attendance Modal */}
      <Modal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        title="Event Attendance Console"
        maxWidth="md"
      >
        <div className="space-y-6 text-center">
          <div>
            <p className="text-xs text-slate-500">
              Active attendance token generated for <span className="font-semibold">{event.title}</span>
            </p>
            {qrToken && (
              <div className="my-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-brand-500 flex flex-col items-center justify-center">
                <div className="bg-white p-3 rounded-lg mb-2"><QRCodeSVG value={qrToken} size={192} level="M" /></div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                  Live Attendance Token:
                </span>
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 break-all px-2 mt-1">
                  {qrToken}
                </span>
              </div>
            )}
          </div>

          {/* Manual Student Attendance Verification */}
          <form onSubmit={handleVerifyAttendance} className="text-left space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Record Student Attendance
            </h4>
            <div className="flex gap-2">
              <Input
                placeholder="Enter Student System ID (e.g. 6)"
                value={studentIdToVerify}
                onChange={(e) => setStudentIdToVerify(e.target.value)}
                required
              />
              <Button type="submit" isLoading={isVerifyingStudent} leftIcon={<UserCheck className="w-4 h-4" />}>
                Record
              </Button>
            </div>
            <p className="text-[11px] text-slate-400">
              Recording verified attendance qualifies student for completion credentials.
            </p>
          </form>
        </div>
      </Modal>
    </div>
  );
}
