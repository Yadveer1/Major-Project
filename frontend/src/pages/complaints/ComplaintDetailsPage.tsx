import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Clock,
  User,
  MapPin,
  Calendar,
  CheckCircle,
  MessageSquare,
  Send,
  AlertCircle,
  CheckCircle2,
  Share2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { complaintApi } from '@/api/complaintApi';
import { departmentApi } from '@/api/departmentApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { StatusBadge, PriorityBadge, SlaBadge, RoleBadge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { FeedbackModal } from '@/features/feedback/FeedbackModal';
import { formatDate, formatDateTime, formatRelativeTime } from '@/utils/formatters';
import { ComplaintStatus } from '@/types/complaint';
import toast from 'react-hot-toast';

export function ComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [resolutionNote, setResolutionNote] = useState('');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isReopenOpen, setIsReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignRemarks, setAssignRemarks] = useState('');
  const [assignDepartmentId, setAssignDepartmentId] = useState('');

  const { data: departments = [] } = useQuery({
    queryKey: ['active-departments'],
    queryFn: async () => (await departmentApi.getActiveDepartments()).data,
    enabled: isAssignModalOpen,
  });

  const { data: complaint, isLoading, isError } = useQuery({
    queryKey: ['complaint', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await complaintApi.getComplaintById(id);
      return res.data;
    },
    enabled: !!id,
  });

  // Comment Mutation
  const commentMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No complaint ID');
      return complaintApi.addComment(id, { comment: commentText, isInternal });
    },
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      toast.success('Comment posted');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    },
  });

  // Resolve Mutation
  const resolveMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No complaint ID');
      return complaintApi.updateStatus(id, {
        status: 'RESOLVED',
        note: resolutionNote,
      });
    },
    onSuccess: () => {
      setIsResolveModalOpen(false);
      setResolutionNote('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      toast.success('Complaint resolved successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update status');
    },
  });

  const startWorkMutation = useMutation({
    mutationFn: () => complaintApi.updateStatus(id!, { status: 'IN_PROGRESS' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      toast.success('Complaint is in progress');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update complaint'),
  });

  const reopenMutation = useMutation({
    mutationFn: () => complaintApi.reopen(id!, reopenReason),
    onSuccess: () => {
      setIsReopenOpen(false);
      setReopenReason('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      toast.success('Complaint reopened');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to reopen complaint'),
  });

  // Assign Mutation
  const assignMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No complaint ID');
      return complaintApi.assignComplaint(id, {
        departmentId: Number(assignDepartmentId),
        remarks: assignRemarks,
      });
    },
    onSuccess: () => {
      setIsAssignModalOpen(false);
      setAssignRemarks('');
      setAssignDepartmentId('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      toast.success('Complaint assigned successfully');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to assign complaint');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 w-1/4 rounded-md" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (isError || !complaint) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          Complaint Not Found
        </h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Unable to locate the complaint record with identifier {id}.
        </p>
        <Link to="/complaints">
          <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Complaints
          </Button>
        </Link>
      </div>
    );
  }

  const isStaffOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'STAFF' ||
    user?.role === 'HOD';

  const isReporter = user?.id === complaint.reporterId;
  const isResolved = complaint.status === 'RESOLVED' || complaint.status === 'CLOSED';

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/complaints"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                {complaint.complaintNumber}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {complaint.title}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isStaffOrAdmin && complaint.status === 'SUBMITTED' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAssignModalOpen(true)}
            >
              Assign Team
            </Button>
          )}

          {isStaffOrAdmin && complaint.status === 'SUBMITTED' && <Button size="sm" variant="outline" onClick={() => startWorkMutation.mutate()} isLoading={startWorkMutation.isPending}>Start Work</Button>}
          {isStaffOrAdmin && ['ASSIGNED', 'IN_PROGRESS', 'REOPENED'].includes(complaint.status) && (
            <Button
              variant="success"
              size="sm"
              onClick={() => setIsResolveModalOpen(true)}
              leftIcon={<CheckCircle className="w-4 h-4" />}
            >
              Mark Resolved
            </Button>
          )}

          {isReporter && isResolved && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsFeedbackOpen(true)}
              leftIcon={<Star className="w-4 h-4" />}
            >
              Rate Resolution
            </Button>
          )}
          {isReporter && complaint.status === 'RESOLVED' && <Button variant="outline" size="sm" onClick={() => setIsReopenOpen(true)}>Reopen Complaint</Button>}
        </div>
      </div>

      {/* Grid Layout: Main Details + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Details, Timeline, Resolution, Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Card */}
          <Card>
            <CardHeader>
              <CardTitle>Complaint Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
                  Description
                </span>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {complaint.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Location</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {complaint.location}
                  </p>
                </div>

                <div>
                  <span className="text-slate-400 font-medium">Department</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {complaint.departmentName || 'General Campus Admin'}
                  </p>
                </div>
              </div>

              {complaint.resolutionNote && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Resolution Summary
                  </span>
                  <p className="text-xs text-emerald-900 dark:text-emerald-200 mt-1 whitespace-pre-wrap">
                    {complaint.resolutionNote}
                  </p>
                  {complaint.resolvedAt && (
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-2">
                      Resolved on {formatDateTime(complaint.resolvedAt)}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Lifecycle Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                <div className="relative">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-brand-600 ring-4 ring-white dark:ring-slate-900" />
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Complaint Submitted
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Reported by {complaint.reporterName} • {formatDateTime(complaint.createdAt)}
                  </p>
                </div>

                {complaint.status !== 'SUBMITTED' && (
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Triage & In Progress
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Assigned to {complaint.assignedStaffName || 'Operations Team'}
                    </p>
                  </div>
                )}

                {isResolved && (
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Resolved & Closed
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {complaint.resolvedAt ? formatDateTime(complaint.resolvedAt) : 'Completed'}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Activity & Comments</CardTitle>
                <span className="text-xs text-slate-400">
                  {complaint.comments?.length || 0} comments
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Existing comments */}
              <div className="space-y-3">
                {complaint.comments?.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No comments posted yet.</p>
                ) : (
                  complaint.comments?.map((c) => (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                        c.isInternal
                          ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40'
                          : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {c.authorName}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase">
                            • {c.authorRole}
                          </span>
                          {c.isInternal && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-300">
                              INTERNAL NOTE
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {formatRelativeTime(c.createdAt)}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {c.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* Add comment form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (commentText.trim()) commentMutation.mutate();
                }}
                className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2"
              >
                <Textarea
                  placeholder="Type an update or comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={2}
                />
                <div className="flex items-center justify-between">
                  {isStaffOrAdmin ? (
                    <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isInternal}
                        onChange={(e) => setIsInternal(e.target.checked)}
                        className="rounded text-brand-600 focus:ring-brand-500"
                      />
                      <span>Internal staff note only</span>
                    </label>
                  ) : <div />}

                  <Button
                    type="submit"
                    size="sm"
                    isLoading={commentMutation.isPending}
                    leftIcon={<Send className="w-3.5 h-3.5" />}
                  >
                    Post Comment
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: SLA Card & Meta Information */}
        <div className="space-y-6">
          {/* SLA Card */}
          <Card>
            <CardHeader>
              <CardTitle>SLA Compliance Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Status</span>
                <SlaBadge slaStatus={complaint.slaStatus} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">SLA Deadline</span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {complaint.slaDeadline ? formatDateTime(complaint.slaDeadline) : 'Standard 24h'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Automated SLA Escalation
                </p>
                <p>
                  Issues exceeding SLA target deadlines are automatically escalated to Department HOD and Campus Operations Lead.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Reporter & Meta Card */}
          <Card>
            <CardHeader>
              <CardTitle>Reporter & Assignment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs">
              <div>
                <span className="text-slate-400">Reporter</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {complaint.reporterName}
                </p>
                <p className="text-slate-400 text-[11px]">{complaint.reporterEmail}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Assigned Technician</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {complaint.assignedStaffName || 'Unassigned (General Queue)'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Filing Date</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {formatDateTime(complaint.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Resolve Modal */}
      <Modal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        title="Resolve Complaint"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            resolveMutation.mutate();
          }}
          className="space-y-4"
        >
          <Textarea
            label="Resolution Notes & Actions Taken"
            placeholder="Please detail what repairs or actions were performed to rectify the issue..."
            value={resolutionNote}
            onChange={(e) => setResolutionNote(e.target.value)}
            rows={4}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsResolveModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="success" isLoading={resolveMutation.isPending}>
              Confirm Resolution
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Complaint to Team"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            assignMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select label="Department" placeholder="Select a department" value={assignDepartmentId} onChange={(e) => setAssignDepartmentId(e.target.value)} options={departments.map((department) => ({ label: department.name, value: department.id }))} required />
          <Textarea
            label="Assignment Remarks / Special Instructions"
            placeholder="e.g. Assigned to Network Maintenance Team for router replacement"
            value={assignRemarks}
            onChange={(e) => setAssignRemarks(e.target.value)}
            rows={3}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={assignMutation.isPending}>
              Assign Complaint
            </Button>
          </div>
        </form>
      </Modal>

      {/* Feedback Modal */}
      <Modal isOpen={isReopenOpen} onClose={() => setIsReopenOpen(false)} title="Reopen complaint">
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); reopenMutation.mutate(); }}>
          <Textarea label="Why does the issue need further work?" value={reopenReason} onChange={(event) => setReopenReason(event.target.value)} required />
          <Button type="submit" isLoading={reopenMutation.isPending}>Reopen Complaint</Button>
        </form>
      </Modal>
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        referenceType="COMPLAINT"
        referenceId={String(complaint.id)}
        title={`Rate Complaint Resolution (${complaint.complaintNumber})`}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['complaint', id] });
        }}
      />
    </div>
  );
}
