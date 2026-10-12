import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Pin,
  Calendar,
  User,
  Plus,
  Search,
  AlertTriangle,
  Building,
} from 'lucide-react';
import { noticeApi } from '@/api/noticeApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate } from '@/utils/formatters';
import { NoticeResponse, NoticePriority, TargetAudience } from '@/types/notice';
import toast from 'react-hot-toast';

export function NoticesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  // Publish Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<NoticePriority>('NORMAL');
  const [targetAudience, setTargetAudience] = useState<TargetAudience>('ALL');
  const [pinned, setPinned] = useState(false);

  const isStaffOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'HOD';

  const { data: rawNotices, isLoading } = useQuery({
    queryKey: ['notices'],
    queryFn: async () => {
      const res = await noticeApi.getNotices();
      return res.data || [];
    },
  });

  const notices: NoticeResponse[] = Array.isArray(rawNotices)
    ? rawNotices
    : Array.isArray((rawNotices as any)?.content)
    ? (rawNotices as any).content
    : [];

  const publishMutation = useMutation({
    mutationFn: noticeApi.publishNotice,
    onSuccess: () => {
      toast.success('Campus bulletin notice published successfully');
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      setIsPublishModalOpen(false);
      setTitle('');
      setContent('');
      setPinned(false);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to publish notice');
    },
  });

  const filteredNotices = notices.filter(
    (n) =>
      n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pinnedNotices = filteredNotices.filter((n) => n.pinned);
  const regularNotices = filteredNotices.filter((n) => !n.pinned);

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      toast.error('Please enter title and content');
      return;
    }

    publishMutation.mutate({
      title,
      content,
      priority,
      targetAudience,
      pinned,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Notice Bulletin & Campus Alerts
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Official announcements, academic notices, holidays, and circulars
          </p>
        </div>
        {isStaffOrAdmin && (
          <Button
            onClick={() => setIsPublishModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Publish Notice
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Input
          placeholder="Search notices and circulars..."
          leftIcon={<Search className="w-4 h-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Notice List */}
      {isLoading ? (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : filteredNotices.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No active notices"
          description="There are currently no active announcements on the campus bulletin."
          actionLabel={isStaffOrAdmin ? 'Publish a Notice' : undefined}
          onAction={isStaffOrAdmin ? () => setIsPublishModalOpen(true) : undefined}
        />
      ) : (
        <div className="space-y-4">
          {/* Pinned Section */}
          {pinnedNotices.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Pin className="w-3.5 h-3.5" />
                Pinned Announcements
              </span>
              {pinnedNotices.map((n) => (
                <div
                  key={n.id}
                  className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border-2 border-amber-300 dark:border-amber-800 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Pin className="w-4 h-4 text-amber-600 shrink-0" />
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                        {n.title}
                      </h3>
                    </div>
                    <Badge variant={n.priority === 'URGENT' || n.priority === 'HIGH' ? 'danger' : 'warning'}>
                      {n.priority}
                    </Badge>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {n.content}
                  </p>

                  <div className="pt-2 border-t border-amber-200/60 dark:border-amber-900/60 flex items-center justify-between text-xs text-slate-400">
                    <span>Published by {n.authorName}</span>
                    <span>{formatDate(n.publishedAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Regular Notices */}
          {regularNotices.map((n) => (
            <div
              key={n.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                  {n.title}
                </h3>
                <Badge variant={n.priority === 'URGENT' || n.priority === 'HIGH' ? 'danger' : 'slate'}>
                  {n.priority}
                </Badge>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {n.content}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span>Author: {n.authorName}</span>
                  {n.targetAudience && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500">
                      Audience: {n.targetAudience}
                    </span>
                  )}
                </div>
                <span>{formatDate(n.publishedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Publish Modal */}
      <Modal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        title="Publish Notice to Campus Bulletin"
        maxWidth="lg"
      >
        <form onSubmit={handlePublishSubmit} className="space-y-4">
          <Input
            label="Notice Title"
            placeholder="e.g. Schedule for Mid-Semester Examinations Fall 2026"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Priority Level"
              value={priority}
              onChange={(e) => setPriority(e.target.value as NoticePriority)}
              options={[
                { label: 'Normal', value: 'NORMAL' },
                { label: 'High', value: 'HIGH' },
                { label: 'Urgent Alert', value: 'URGENT' },
                { label: 'Low', value: 'LOW' },
              ]}
            />
            <Select
              label="Target Audience"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value as TargetAudience)}
              options={[
                { label: 'All Campus Community', value: 'ALL' },
                { label: 'Students Only', value: 'STUDENTS' },
                { label: 'Faculty Only', value: 'FACULTY' },
                { label: 'Staff Only', value: 'STAFF' },
              ]}
            />
          </div>

          <Textarea
            label="Notice Content & Directives"
            placeholder="Enter the full text of the circular, deadlines, or announcements..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            required
          />

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="rounded text-brand-600 focus:ring-brand-500"
            />
            <span className="font-semibold">Pin this notice to top of the bulletin</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsPublishModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={publishMutation.isPending}>
              Broadcast Notice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
