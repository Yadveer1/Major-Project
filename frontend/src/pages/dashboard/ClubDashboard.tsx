import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Calendar,
  Award,
  Plus,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { clubApi } from '@/api/clubApi';
import { eventApi } from '@/api/eventApi';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

export function ClubDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: clubsData } = useQuery({
    queryKey: ['clubs-coordinator'],
    queryFn: async () => {
      const res = await clubApi.searchClubs();
      return res.data.content;
    },
  });

  const clubs = clubsData || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-purple-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-purple-300">
            Student Activities & Club Coordinator
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
            Club Executive Console
          </h1>
          <p className="text-purple-200 text-xs sm:text-sm mt-1 max-w-xl">
            Manage your student organizations, launch induction drives, assign task boards, and organize campus events.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => navigate('/events')}
            leftIcon={<Calendar className="w-4 h-4" />}
          >
            Manage Events
          </Button>
        </div>
      </div>

      {/* Clubs List */}
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
          Your Registered Student Organizations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((club) => (
            <div
              key={club.id}
              onClick={() => navigate(`/clubs/${club.id}`)}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-purple-500/40 transition-all cursor-pointer space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-bold text-lg flex items-center justify-center">
                  {club.name[0]}
                </div>
                <span className="text-xs font-mono text-slate-400 font-bold">
                  {club.code}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">
                  {club.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {club.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                  <Users className="w-3.5 h-3.5 text-purple-600" />
                  {club.memberCount} members
                </span>
                <span className="text-purple-600 font-semibold flex items-center gap-0.5">
                  Open Workspace <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
