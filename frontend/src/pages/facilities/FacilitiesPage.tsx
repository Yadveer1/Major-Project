import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  Search,
  Calendar,
  Layers,
  CheckCircle2,
  Wrench,
  Sparkles,
} from 'lucide-react';
import { facilityApi } from '@/api/facilityApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { FacilityType } from '@/types/facility';

export function FacilitiesPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<FacilityType | undefined>(undefined);

  const { data: facilities = [], isLoading } = useQuery({
    queryKey: ['facilities'],
    queryFn: async () => {
      const res = await facilityApi.listFacilities();
      return res.data || [];
    },
  });

  const filteredFacilities = facilities.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.building.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !selectedType || f.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Campus Facilities & Infrastructure
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Browse auditoriums, computer labs, seminar halls, and sports grounds
          </p>
        </div>
        <Button
          onClick={() => navigate('/bookings')}
          leftIcon={<Calendar className="w-4 h-4" />}
        >
          Manage Bookings
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search by facility name, code, or building..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          placeholder="All Facility Types"
          value={selectedType || ''}
          onChange={(e) => setSelectedType((e.target.value as FacilityType) || undefined)}
          options={[
            { label: 'Auditorium', value: 'AUDITORIUM' },
            { label: 'Seminar Hall', value: 'SEMINAR_HALL' },
            { label: 'Computer / Tech Lab', value: 'LAB' },
            { label: 'Sports Ground / Arena', value: 'SPORTS_GROUND' },
            { label: 'Conference Room', value: 'CONFERENCE_ROOM' },
            { label: 'Classroom', value: 'CLASSROOM' },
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
      ) : filteredFacilities.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No facilities found"
          description="Try broadening your search term or selecting a different facility type."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFacilities.map((facility) => (
            <div
              key={facility.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-500/40 transition-all flex flex-col justify-between overflow-hidden"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-semibold text-brand-600 dark:text-brand-400">
                      {facility.code}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                      {facility.name}
                    </h3>
                  </div>
                  {facility.status === 'ACTIVE' ? (
                    <Badge variant="success" dot>
                      Active
                    </Badge>
                  ) : facility.status === 'MAINTENANCE' ? (
                    <Badge variant="warning" dot>
                      Maintenance
                    </Badge>
                  ) : (
                    <Badge variant="slate">Inactive</Badge>
                  )}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {facility.description || 'High-capacity academic facility equipped with smart AV equipment.'}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Location:</span>
                    <span className="font-medium">
                      {facility.building}, Floor {facility.floor}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Capacity:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-brand-600" />
                      {facility.capacity} seats
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Type:</span>
                    <span className="font-medium">{facility.type.replace('_', ' ')}</span>
                  </div>
                </div>

                {facility.equipment && facility.equipment.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                      Equipment
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {facility.equipment.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => navigate(`/bookings?facilityId=${facility.id}`)}
                  disabled={facility.status !== 'ACTIVE'}
                >
                  {facility.status === 'ACTIVE' ? 'Book Facility' : 'Unavailable'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
