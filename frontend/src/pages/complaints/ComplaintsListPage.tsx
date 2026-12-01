import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Clock,
  MapPin,
} from 'lucide-react';
import { complaintApi } from '@/api/complaintApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { StatusBadge, PriorityBadge, SlaBadge } from '@/components/ui/Badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { CreateComplaintModal } from '@/features/complaints/CreateComplaintModal';
import { formatDate, formatRelativeTime } from '@/utils/formatters';
import { ComplaintStatus, ComplaintPriority } from '@/types/complaint';

export function ComplaintsListPage() {
  const navigate = useNavigate();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<ComplaintStatus | undefined>(undefined);
  const [priority, setPriority] = useState<ComplaintPriority | undefined>(undefined);

  const { data, isLoading } = useQuery({
    queryKey: ['complaints', page, size, query, status, priority],
    queryFn: async () => {
      const res = await complaintApi.searchComplaints({
        page,
        size,
        query: query.trim() || undefined,
        status,
        priority,
      });
      return res.data;
    },
  });

  const complaints = data?.content || [];
  const totalElements = data?.totalElements || 0;
  const totalPages = data?.totalPages || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Campus Complaints & SLA
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track grievances, assignment progress, and SLA compliance
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Raise Complaint
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search by ID, title, or location..."
            leftIcon={<Search className="w-4 h-4" />}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>

        <Select
          placeholder="All Statuses"
          value={status || ''}
          onChange={(e) => {
            setStatus((e.target.value as ComplaintStatus) || undefined);
            setPage(0);
          }}
          options={[
            { label: 'Submitted', value: 'SUBMITTED' },
            { label: 'Assigned', value: 'ASSIGNED' },
            { label: 'In Progress', value: 'IN_PROGRESS' },
            { label: 'Resolved', value: 'RESOLVED' },
            { label: 'Closed', value: 'CLOSED' },
            { label: 'Reopened', value: 'REOPENED' },
          ]}
        />

        <Select
          placeholder="All Priorities"
          value={priority || ''}
          onChange={(e) => {
            setPriority((e.target.value as ComplaintPriority) || undefined);
            setPage(0);
          }}
          options={[
            { label: 'Critical', value: 'CRITICAL' },
            { label: 'High', value: 'HIGH' },
            { label: 'Medium', value: 'MEDIUM' },
            { label: 'Low', value: 'LOW' },
          ]}
        />
      </div>

      {/* Content */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No complaints found"
          description={
            query || status || priority
              ? 'No complaints match the selected filter criteria. Try resetting your search.'
              : 'You have not submitted or been assigned any complaints yet.'
          }
          actionLabel="Raise a Complaint"
          onAction={() => setIsCreateOpen(true)}
          actionIcon={<Plus className="w-4 h-4" />}
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop Table */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Complaint Ref</TableHead>
                  <TableHead>Issue & Location</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>SLA Health</TableHead>
                  <TableHead>Date Filed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {complaints.map((item) => (
                  <TableRow
                    key={item.id}
                    onClick={() => navigate(`/complaints/${item.id}`)}
                    className="cursor-pointer"
                  >
                    <TableCell className="font-mono font-semibold text-brand-600 dark:text-brand-400">
                      {item.complaintNumber}
                    </TableCell>
                    <TableCell>
                      <div className="max-w-md">
                        <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{item.location}</span>
                          {item.departmentName && <span>• {item.departmentName}</span>}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={item.priority} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <SlaBadge slaStatus={item.slaStatus} />
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card representation */}
          <div className="md:hidden space-y-3">
            {complaints.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/complaints/${item.id}`)}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                    {item.complaintNumber}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{item.location}</span>
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <PriorityBadge priority={item.priority} />
                  <SlaBadge slaStatus={item.slaStatus} />
                </div>
              </div>
            ))}
          </div>

          {/* Server-Side Pagination */}
          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            size={size}
            onPageChange={setPage}
            onSizeChange={(newSize) => {
              setSize(newSize);
              setPage(0);
            }}
          />
        </div>
      )}

      {/* Create Modal */}
      <CreateComplaintModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </div>
  );
}
