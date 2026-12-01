import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  Building2,
  Plus,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  Filter,
} from 'lucide-react';
import { facilityApi, bookingApi } from '@/api/facilityApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/Badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/Table';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate, formatTime } from '@/utils/formatters';
import { BookingResponse, BookingAvailabilityResponse } from '@/types/facility';
import toast from 'react-hot-toast';

export function BookingsPage() {
  const [searchParams] = useSearchParams();
  const initialFacilityId = searchParams.get('facilityId');
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const isStaffOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'HOD';

  // Modal State
  const [isBookModalOpen, setIsBookModalOpen] = useState(!!initialFacilityId);
  const [selectedFacilityId, setSelectedFacilityId] = useState<number | undefined>(
    initialFacilityId ? Number(initialFacilityId) : undefined
  );
  const [bookingDate, setBookingDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState('10:00:00');
  const [endTime, setEndTime] = useState('12:00:00');
  const [purpose, setPurpose] = useState('');

  // Availability Check State
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<BookingAvailabilityResponse | null>(null);

  // Approval Modal State
  const [selectedBookingForDecision, setSelectedBookingForDecision] = useState<BookingResponse | null>(null);
  const [isDecisionModalOpen, setIsDecisionModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // 1. Fetch Facilities for dropdown
  const { data: facilities = [] } = useQuery({
    queryKey: ['facilities'],
    queryFn: async () => {
      const res = await facilityApi.listFacilities();
      return res.data || [];
    },
  });

  // 2. Fetch Bookings (all if admin, my bookings if student)
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: isStaffOrAdmin ? ['bookings-all'] : ['bookings-me'],
    queryFn: async () => {
      if (isStaffOrAdmin) {
        const res = await bookingApi.listAllBookings({ page: 0, size: 50 });
        return res.data.content;
      } else {
        const res = await bookingApi.listMyBookings();
        return res.data;
      }
    },
  });

  const bookings: BookingResponse[] = bookingsData || [];

  // 3. Availability check handler
  const handleCheckAvailability = async () => {
    if (!selectedFacilityId || !bookingDate || !startTime || !endTime) {
      toast.error('Please specify facility, date, start time, and end time');
      return;
    }

    setIsCheckingAvailability(true);
    try {
      const res = await bookingApi.checkAvailability(
        selectedFacilityId,
        bookingDate,
        startTime,
        endTime
      );
      setAvailabilityResult(res.data);
      if (res.data.available) {
        toast.success('Time slot is available!');
      } else {
        toast.error('Facility is already booked for this slot. Please choose another time.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to check slot availability');
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  // 4. Create Booking Mutation
  const createBookingMutation = useMutation({
    mutationFn: bookingApi.createBooking,
    onSuccess: () => {
      toast.success('Booking requested successfully! Pending administrative confirmation.');
      queryClient.invalidateQueries({ queryKey: ['bookings-me'] });
      queryClient.invalidateQueries({ queryKey: ['bookings-all'] });
      setIsBookModalOpen(false);
      setPurpose('');
      setAvailabilityResult(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit booking reservation');
    },
  });

  // 5. Decision Mutation (Admin / HOD)
  const decideMutation = useMutation({
    mutationFn: ({ id, approved, reason }: { id: number; approved: boolean; reason?: string }) =>
      bookingApi.decideBooking(id, { approved, rejectionReason: reason }),
    onSuccess: () => {
      toast.success('Booking decision recorded');
      queryClient.invalidateQueries({ queryKey: ['bookings-all'] });
      setIsDecisionModalOpen(false);
      setSelectedBookingForDecision(null);
      setRejectionReason('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to record decision');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: bookingApi.cancelBooking,
    onSuccess: () => {
      toast.success('Booking cancelled');
      queryClient.invalidateQueries({ queryKey: ['bookings-me'] });
      queryClient.invalidateQueries({ queryKey: ['bookings-all'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel booking'),
  });

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacilityId || !purpose.trim()) {
      toast.error('Please enter purpose of booking');
      return;
    }

    createBookingMutation.mutate({
      facilityId: selectedFacilityId,
      purpose,
      bookingDate,
      startTime,
      endTime,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {isStaffOrAdmin ? 'Institutional Facility Bookings' : 'My Facility Bookings'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Reserve campus auditoriums, conference rooms, labs, and track approvals
          </p>
        </div>
        <Button
          onClick={() => {
            setAvailabilityResult(null);
            setIsBookModalOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Book a Facility
        </Button>
      </div>

      {/* Bookings Table */}
      {isLoading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings recorded"
          description={
            isStaffOrAdmin
              ? 'There are currently no facility reservation requests in the system.'
              : 'You have not submitted any facility reservation requests yet.'
          }
          actionLabel="Book a Facility"
          onAction={() => setIsBookModalOpen(true)}
          actionIcon={<Plus className="w-4 h-4" />}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Facility</TableHead>
              <TableHead>Reserved By</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time Slot</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-semibold text-slate-900 dark:text-slate-100">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-brand-600 shrink-0" />
                    <span>{b.facility.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{b.requester.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-slate-700 dark:text-slate-300">
                  {formatDate(b.bookingDate)}
                </TableCell>
                <TableCell className="text-xs font-mono">
                  {formatTime(b.startTime)} - {formatTime(b.endTime)}
                </TableCell>
                <TableCell className="max-w-xs truncate text-xs text-slate-600 dark:text-slate-300">
                  {b.purpose}
                </TableCell>
                <TableCell>
                  <StatusBadge status={b.status} />
                </TableCell>
                {isStaffOrAdmin && (
                  <TableCell>
                    {b.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() =>
                            decideMutation.mutate({ id: b.id, approved: true })
                          }
                          isLoading={decideMutation.isPending}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            setSelectedBookingForDecision(b);
                            setIsDecisionModalOpen(true);
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </TableCell>
                )}
                {!isStaffOrAdmin && <TableCell>{b.requester.id === user?.id && (b.status === 'PENDING' || b.status === 'APPROVED') ? <Button size="sm" variant="outline" onClick={() => cancelMutation.mutate(b.id)} isLoading={cancelMutation.isPending}>Cancel</Button> : <span className="text-xs text-slate-400">—</span>}</TableCell>}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Book Facility Modal */}
      <Modal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        title="Reserve Campus Facility"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmitBooking} className="space-y-4">
          <Select
            label="Select Facility"
            placeholder="Choose facility..."
            value={selectedFacilityId || ''}
            onChange={(e) => {
              setSelectedFacilityId(Number(e.target.value));
              setAvailabilityResult(null);
            }}
            options={facilities
              .filter((f) => f.status === 'AVAILABLE')
              .map((f) => ({
                label: `${f.name} (${f.building} - Cap: ${f.capacity})`,
                value: f.id,
              }))}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Booking Date"
              type="date"
              value={bookingDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => {
                setBookingDate(e.target.value);
                setAvailabilityResult(null);
              }}
              required
            />
            <Input
              label="Start Time"
              type="time"
              value={startTime.slice(0, 5)}
              onChange={(e) => {
                setStartTime(e.target.value + ':00');
                setAvailabilityResult(null);
              }}
              required
            />
            <Input
              label="End Time"
              type="time"
              value={endTime.slice(0, 5)}
              onChange={(e) => {
                setEndTime(e.target.value + ':00');
                setAvailabilityResult(null);
              }}
              required
            />
          </div>

          {/* Availability Checker button & indicator */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Step 1: Check Slot Availability
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCheckAvailability}
                isLoading={isCheckingAvailability}
              >
                Verify Slot
              </Button>
            </div>

            {availabilityResult && (
              <div
                className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                  availabilityResult.available
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200'
                }`}
              >
                {availabilityResult.available ? (
                  <>
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>This facility is free and available for the requested time.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                    <span>This facility is already booked for the selected time. Please choose another time.</span>
                  </>
                )}
              </div>
            )}
          </div>

          <Textarea
            label="Purpose of Booking & Expected Attendees"
            placeholder="e.g. Guest lecture by industry expert on Distributed Systems for 80 attendees..."
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            rows={3}
            required
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsBookModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={createBookingMutation.isPending}
              disabled={availabilityResult ? !availabilityResult.available : false}
            >
              Confirm Reservation Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Rejection Modal */}
      <Modal
        isOpen={isDecisionModalOpen}
        onClose={() => setIsDecisionModalOpen(false)}
        title="Reject Booking Request"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Please provide a reason for rejecting the booking request for{' '}
            <span className="font-semibold text-slate-800">
              {selectedBookingForDecision?.facility.name}
            </span>
            .
          </p>
          <Textarea
            label="Rejection Reason"
            placeholder="e.g. Facility is booked for university examination during this slot..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={3}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsDecisionModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (selectedBookingForDecision) {
                  decideMutation.mutate({
                    id: selectedBookingForDecision.id,
                    approved: false,
                    reason: rejectionReason,
                  });
                }
              }}
              isLoading={decideMutation.isPending}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
