import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Plus,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { eventApi } from '@/api/eventApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate, formatTime } from '@/utils/formatters';
import { EventResponse, EventType } from '@/types/event';
import toast from 'react-hot-toast';

export function EventsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<EventType | undefined>(undefined);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // New Event Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('09:00:00');
  const [endTime, setEndTime] = useState('17:00:00');
  const [venue, setVenue] = useState('');
  const [capacity, setCapacity] = useState(100);
  const [eventType, setEventType] = useState<EventType>('WORKSHOP');
  const [rules, setRules] = useState('');

  const isOrganizer =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'CLUB_COORDINATOR' ||
    user?.role === 'FACULTY' ||
    user?.role === 'HOD';

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await eventApi.listEvents(0, 50);
      return res.data.content;
    },
  });

  const events: EventResponse[] = eventsData || [];

  const createEventMutation = useMutation({
    mutationFn: eventApi.createEvent,
    onSuccess: (res) => {
      toast.success('Event created successfully');
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsCreateOpen(false);
      navigate(`/events/${res.data.id}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create event');
    },
  });

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.venue && e.venue.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = !typeFilter || e.eventType === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !eventDate || !venue) {
      toast.error('Please fill in all required event details');
      return;
    }

    createEventMutation.mutate({
      title,
      description,
      eventDate,
      startTime,
      endTime,
      venue,
      capacity: Number(capacity),
      registrationDeadline: `${eventDate}T23:59:59Z`,
      eventType,
      rules,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Campus Events & Hackathons
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover workshops, technical symposiums, hackathons, and cultural activities
          </p>
        </div>
        {isOrganizer && (
          <Button
            onClick={() => setIsCreateOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Publish Event
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search events by title, keyword, or venue..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          placeholder="All Event Types"
          value={typeFilter || ''}
          onChange={(e) => setTypeFilter((e.target.value as EventType) || undefined)}
          options={[
            { label: 'Hackathon', value: 'HACKATHON' },
            { label: 'Technical Workshop', value: 'WORKSHOP' },
            { label: 'Seminar / Talk', value: 'SEMINAR' },
            { label: 'Cultural Activity', value: 'CULTURAL' },
            { label: 'Sports Event', value: 'SPORTS' },
            { label: 'Conference', value: 'CONFERENCE' },
            { label: 'Webinar', value: 'WEBINAR' },
            { label: 'Other', value: 'OTHER' },
          ]}
        />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          description="There are no upcoming events matching your search criteria."
          actionLabel={isOrganizer ? 'Publish an Event' : undefined}
          onAction={isOrganizer ? () => setIsCreateOpen(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const seatsLeft = Math.max(0, event.capacity - (event.registeredCount || 0));

            return (
              <div
                key={event.id}
                onClick={() => navigate(`/events/${event.id}`)}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-500/40 transition-all flex flex-col justify-between overflow-hidden cursor-pointer group"
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                      {event.eventType}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {seatsLeft} seats left
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors line-clamp-1">
                      {event.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {event.description}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                      <span>{formatDate(event.eventDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                      <span>
                        {formatTime(event.startTime)} - {formatTime(event.endTime)}
                      </span>
                    </div>
                    {event.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
                  <span>View Details & Register</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Event Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Publish Campus Event"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Event Title"
            placeholder="e.g. AI & Cloud Architecture Hackathon 2026"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Event Type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value as EventType)}
              options={[
                { label: 'Hackathon', value: 'HACKATHON' },
                { label: 'Technical Workshop', value: 'WORKSHOP' },
                { label: 'Seminar / Talk', value: 'SEMINAR' },
                { label: 'Cultural Activity', value: 'CULTURAL' },
                { label: 'Sports Event', value: 'SPORTS' },
                { label: 'Conference', value: 'CONFERENCE' },
                { label: 'Webinar', value: 'WEBINAR' },
                { label: 'Other', value: 'OTHER' },
              ]}
            />
            <Input
              label="Max Capacity (Attendees)"
              type="number"
              min={10}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Event Date"
              type="date"
              value={eventDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setEventDate(e.target.value)}
              required
            />
            <Input
              label="Start Time"
              type="time"
              value={startTime.slice(0, 5)}
              onChange={(e) => setStartTime(e.target.value + ':00')}
              required
            />
            <Input
              label="End Time"
              type="time"
              value={endTime.slice(0, 5)}
              onChange={(e) => setEndTime(e.target.value + ':00')}
              required
            />
          </div>

          <Input
            label="Venue Location"
            placeholder="e.g. Main Auditorium, Block A / Online Zoom Link"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            required
          />

          <Textarea
            label="Event Description"
            placeholder="Detailed overview of schedule, speakers, takeaways..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            required
          />

          <Textarea
            label="Rules & Eligibility (Optional)"
            placeholder="e.g. Teams of up to 4 students, bring laptops and chargers..."
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            rows={2}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createEventMutation.isPending}>
              Publish Event
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
