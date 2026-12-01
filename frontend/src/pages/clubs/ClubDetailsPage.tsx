import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Briefcase,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  Calendar,
  AlertCircle,
  FileText,
  UserPlus,
  Send,
} from 'lucide-react';
import { clubApi } from '@/api/clubApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { formatDate } from '@/utils/formatters';
import { ClubTaskStatus, ApplicationStatus } from '@/types/club';
import toast from 'react-hot-toast';

export function ClubDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isRecruitmentModalOpen, setIsRecruitmentModalOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [selectedRecruitmentId, setSelectedRecruitmentId] = useState<number | null>(null);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [reviewRecruitmentId, setReviewRecruitmentId] = useState<number | null>(null);

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');

  // Recruitment form
  const [recruitmentTitle, setRecruitmentTitle] = useState('');
  const [recruitmentDesc, setRecruitmentDesc] = useState('');
  const [positions, setPositions] = useState('Frontend Dev, Designer, Content Lead');

  // Application form
  const [positionApplied, setPositionApplied] = useState('');
  const [sop, setSop] = useState('');

  // Add Member form
  const [newMemberUserId, setNewMemberUserId] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('MEMBER');

  const { data: club, isLoading, isError } = useQuery({
    queryKey: ['club', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await clubApi.getClubById(id);
      return res.data;
    },
    enabled: !!id,
  });

  // Fetch Club Tasks
  const { data: tasks = [] } = useQuery({
    queryKey: ['club-tasks', id],
    queryFn: async () => {
      if (!id) return [];
      const res = await clubApi.getClubTasks(id);
      return res.data || [];
    },
    enabled: !!id,
  });

  const { data: recruitments = [] } = useQuery({
    queryKey: ['club-recruitments', id],
    queryFn: async () => id ? (await clubApi.getRecruitments(id)).data : [],
    enabled: !!id,
  });

  const isCoordinator =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.id === club?.coordinatorId;

  const { data: applications = [] } = useQuery({
    queryKey: ['club-applications', reviewRecruitmentId],
    queryFn: async () => reviewRecruitmentId ? (await clubApi.getApplications(reviewRecruitmentId)).data : [],
    enabled: !!reviewRecruitmentId && isCoordinator,
  });
  const decisionMutation = useMutation({
    mutationFn: ({ applicationId, status }: { applicationId: number; status: ApplicationStatus }) => clubApi.decideApplication(applicationId, status),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['club-applications', reviewRecruitmentId] }); toast.success('Application updated'); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update application'),
  });

  // Mutations
  const createTaskMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No club ID');
      return clubApi.createTask(id, {
        title: taskTitle,
        priority: taskPriority,
      });
    },
    onSuccess: () => {
      toast.success('Task created on Kanban board');
      queryClient.invalidateQueries({ queryKey: ['club-tasks', id] });
      setIsTaskModalOpen(false);
      setTaskTitle('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create task');
    },
  });

  const updateTaskStatusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: number; status: ClubTaskStatus }) =>
      clubApi.updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['club-tasks', id] });
      toast.success('Task moved successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to move task');
    },
  });

  const createRecruitmentMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No club ID');
      return clubApi.createRecruitment(id, {
        title: recruitmentTitle,
        description: recruitmentDesc,
        openPositions: positions.split(',').map((p) => p.trim()),
        deadline: new Date(Date.now() + 14 * 86400000).toISOString(),
      });
    },
    onSuccess: () => {
      toast.success('Recruitment drive launched');
      queryClient.invalidateQueries({ queryKey: ['club', id] });
      queryClient.invalidateQueries({ queryKey: ['club-recruitments', id] });
      setIsRecruitmentModalOpen(false);
      setRecruitmentTitle('');
      setRecruitmentDesc('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to launch recruitment');
    },
  });

  const applyMutation = useMutation({
    mutationFn: () => {
      if (!selectedRecruitmentId) throw new Error('No recruitment ID');
      return clubApi.applyForClub(selectedRecruitmentId, {
        positionApplied,
        statementOfPurpose: sop,
      });
    },
    onSuccess: () => {
      toast.success('Application submitted successfully!');
      setIsApplyModalOpen(false);
      setPositionApplied('');
      setSop('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No club ID');
      return clubApi.addMember(id, Number(newMemberUserId), newMemberRole);
    },
    onSuccess: () => {
      toast.success('Member enrolled in club roster');
      queryClient.invalidateQueries({ queryKey: ['club', id] });
      setIsAddMemberOpen(false);
      setNewMemberUserId('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to enroll member');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 w-1/4 rounded-md" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  if (isError || !club) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold">Club Not Found</h2>
        <Link to="/clubs" className="inline-block mt-4">
          <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Clubs
          </Button>
        </Link>
      </div>
    );
  }

  const columns: { status: ClubTaskStatus; label: string; color: string }[] = [
    { status: 'TODO', label: 'To Do', color: 'border-slate-300' },
    { status: 'IN_PROGRESS', label: 'In Progress', color: 'border-blue-400' },
    { status: 'REVIEW', label: 'Review', color: 'border-amber-400' },
    { status: 'COMPLETED', label: 'Completed', color: 'border-emerald-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/clubs"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                {club.code}
              </span>
              <Badge variant={club.active ? 'success' : 'slate'} dot>
                {club.active ? 'Active Club' : 'Inactive'}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {club.name}
            </h1>
          </div>
        </div>

        {isCoordinator && (
          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAddMemberOpen(true)}
              leftIcon={<UserPlus className="w-4 h-4" />}
            >
              Add Member
            </Button>
            <Button
              size="sm"
              onClick={() => setIsRecruitmentModalOpen(true)}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Launch Recruitment
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview & Mission' },
          { id: 'tasks', label: 'Task Board', count: tasks.length },
          { id: 'recruitments', label: 'Recruitment & Applications' },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About the Organization</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {club.description}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Leadership & Members</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400">Faculty / Student Coordinator</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {club.coordinatorName}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400">Total Registered Members</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-brand-600" />
                    {club.memberCount} active members
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400">Formed On</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {formatDate(club.createdAt)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tab: Tasks Kanban Board */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-slate-100">
              Operations & Event Kanban Board
            </h3>
            {isCoordinator && (
              <Button
                size="sm"
                onClick={() => setIsTaskModalOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Task
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {columns.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.status);
              return (
                <div
                  key={col.status}
                  className="rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 flex flex-col min-h-[400px]"
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {col.label}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto">
                    {colTasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm space-y-2 text-xs"
                      >
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {t.title}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Priority: {t.priority}</span>
                          {/* Move selector */}
                          <select
                            value={t.status}
                            onChange={(e) =>
                              updateTaskStatusMutation.mutate({
                                taskId: t.id,
                                status: e.target.value as ClubTaskStatus,
                              })
                            }
                            className="bg-transparent text-[11px] font-semibold text-brand-600 focus:outline-none"
                          >
                            <option value="TODO">To Do</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="REVIEW">Review</option>
                            <option value="COMPLETED">Completed</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Recruitments */}
      {activeTab === 'recruitments' && (
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              Open Recruitment Drives
            </h3>
            <p className="text-xs text-slate-500">
              Students can apply for leadership, tech, design, and operations roles in this club.
            </p>

            {recruitments.length === 0 && <p className="text-sm text-slate-500">No open recruitment drives.</p>}
            {recruitments.map((recruitment) => <div key={recruitment.id} className="p-4 rounded-xl bg-brand-50/50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                  Recruitment drive
                </span>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mt-0.5">
                  {recruitment.title}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {recruitment.description}
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setSelectedRecruitmentId(recruitment.id);
                  setIsApplyModalOpen(true);
                }}
              >
                Apply for Position
              </Button>
              {isCoordinator && <Button size="sm" variant="outline" onClick={() => setReviewRecruitmentId(recruitment.id)}>Review Applications</Button>}
            </div>)}
            {reviewRecruitmentId && <div className="space-y-3">
              <h4 className="font-semibold">Applications</h4>
              {applications.length === 0 && <p className="text-sm text-slate-500">No applications yet.</p>}
              {applications.map(application => <div key={application.id} className="rounded-xl border p-3 space-y-2">
                <p className="text-sm font-semibold">{application.applicantName} — {application.positionApplied}</p>
                <p className="text-xs">{application.statementOfPurpose}</p>
                <p className="text-xs">{application.status}</p>
                <div className="flex gap-2"><Button size="sm" variant="success" onClick={() => decisionMutation.mutate({ applicationId: application.id, status: 'SELECTED' })}>Select</Button><Button size="sm" variant="outline" onClick={() => decisionMutation.mutate({ applicationId: application.id, status: 'REJECTED' })}>Reject</Button></div>
              </div>)}
            </div>}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title="Add Task to Board"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createTaskMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Task Title"
            placeholder="e.g. Design Hackathon Poster & Badges"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            required
          />
          <Select
            label="Priority"
            value={taskPriority}
            onChange={(e) => setTaskPriority(e.target.value as any)}
            options={[
              { label: 'Medium', value: 'MEDIUM' },
              { label: 'High', value: 'HIGH' },
              { label: 'Low', value: 'LOW' },
            ]}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createTaskMutation.isPending}>
              Create Task
            </Button>
          </div>
        </form>
      </Modal>

      {/* Recruitment Modal */}
      <Modal
        isOpen={isRecruitmentModalOpen}
        onClose={() => setIsRecruitmentModalOpen(false)}
        title="Launch Club Recruitment Drive"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createRecruitmentMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Recruitment Drive Title"
            placeholder="e.g. Fall 2026 Core Team Induction"
            value={recruitmentTitle}
            onChange={(e) => setRecruitmentTitle(e.target.value)}
            required
          />
          <Input
            label="Open Roles (comma separated)"
            value={positions}
            onChange={(e) => setPositions(e.target.value)}
            required
          />
          <Textarea
            label="Drive Description & Eligibility"
            value={recruitmentDesc}
            onChange={(e) => setRecruitmentDesc(e.target.value)}
            rows={3}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsRecruitmentModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createRecruitmentMutation.isPending}>
              Launch Drive
            </Button>
          </div>
        </form>
      </Modal>

      {/* Apply Modal */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="Apply for Club Position"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Position Applied"
            placeholder="e.g. Frontend Developer"
            value={positionApplied}
            onChange={(e) => setPositionApplied(e.target.value)}
            required
          />
          <Textarea
            label="Statement of Purpose / Why do you want to join?"
            placeholder="Describe your skills, past projects, and what you will contribute..."
            value={sop}
            onChange={(e) => setSop(e.target.value)}
            rows={4}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={applyMutation.isPending}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        title="Enroll Registered User to Club"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addMemberMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="User System ID"
            placeholder="e.g. 5"
            type="number"
            value={newMemberUserId}
            onChange={(e) => setNewMemberUserId(e.target.value)}
            required
          />
          <Select
            label="Role in Club"
            value={newMemberRole}
            onChange={(e) => setNewMemberRole(e.target.value)}
            options={[
              { label: 'General Member', value: 'MEMBER' },
              { label: 'Core Member', value: 'CORE_MEMBER' },
              { label: 'Coordinator', value: 'COORDINATOR' },
            ]}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsAddMemberOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={addMemberMutation.isPending}>
              Enroll Member
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
