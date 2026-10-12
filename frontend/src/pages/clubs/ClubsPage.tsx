import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Search,
  Plus,
  ArrowRight,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { clubApi } from '@/api/clubApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ClubResponse } from '@/types/club';
import toast from 'react-hot-toast';

export function ClubsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Create form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  const isCoordinatorOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'CLUB_COORDINATOR';

  const { data: clubsData, isLoading } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => {
      const res = await clubApi.searchClubs();
      return res.data.content;
    },
  });

  const clubs: ClubResponse[] = clubsData || [];

  const createClubMutation = useMutation({
    mutationFn: clubApi.createClub,
    onSuccess: (res) => {
      toast.success(`Club ${res.data.name} registered successfully`);
      queryClient.invalidateQueries({ queryKey: ['clubs'] });
      setIsCreateOpen(false);
      setName('');
      setCode('');
      setDescription('');
      navigate(`/clubs/${res.data.id}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create club');
    },
  });

  const filteredClubs = clubs.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code || !description) {
      toast.error('Please complete all club details');
      return;
    }
    createClubMutation.mutate({ name, code, description });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Clubs & Student Societies
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Discover student-led engineering, cultural, robotics, and coding organizations
          </p>
        </div>
        {isCoordinatorOrAdmin && (
          <Button
            onClick={() => setIsCreateOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Register Club
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Input
          placeholder="Search clubs by name, code, or activities..."
          leftIcon={<Search className="w-4 h-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filteredClubs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No clubs registered yet"
          description="Register the first student society or broaden your search criteria."
          actionLabel={isCoordinatorOrAdmin ? 'Register a Club' : undefined}
          onAction={isCoordinatorOrAdmin ? () => setIsCreateOpen(true) : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClubs.map((club) => (
            <div
              key={club.id}
              onClick={() => navigate(`/clubs/${club.id}`)}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-500/40 transition-all flex flex-col justify-between overflow-hidden cursor-pointer group p-6"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-700 to-brand-500 text-white font-bold text-lg flex items-center justify-center shadow-md">
                    {club.name[0]}
                  </div>
                  <Badge variant={club.active ? 'success' : 'slate'} dot>
                    {club.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <div>
                  <span className="text-xs font-mono font-semibold text-brand-600 dark:text-brand-400">
                    {club.code}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 transition-colors mt-0.5">
                    {club.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3">
                    {club.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Coordinator:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {club.coordinatorName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Roster:</span>
                    <span className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                      <Users className="w-3.5 h-3.5 text-brand-600" />
                      {club.memberCount} members
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
                <span>View Club Workspace</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Register Club Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Register New Student Club"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Club Name"
            placeholder="e.g. Google Developer Student Club"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Club Code / Acronym"
            placeholder="e.g. GDSC"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />

          <Textarea
            label="Mission & Description"
            placeholder="Describe club objectives, activities, and workshops planned..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createClubMutation.isPending}>
              Register Club
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
