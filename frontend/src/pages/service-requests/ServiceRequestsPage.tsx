import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Building,
  User,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { serviceRequestApi } from '@/api/serviceRequestApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { StatusBadge } from '@/components/ui/Badge';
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
import { formatDate } from '@/utils/formatters';
import { ServiceRequestStatus } from '@/types/serviceRequest';
import toast from 'react-hot-toast';

export function ServiceRequestsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTypeId, setSelectedTypeId] = useState<number | undefined>(undefined);
  const [purpose, setPurpose] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<ServiceRequestStatus | undefined>(undefined);

  // 1. Fetch available Service Types catalog
  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['service-types'],
    queryFn: async () => {
      const res = await serviceRequestApi.getServiceTypes();
      return res.data || [];
    },
  });

  // 2. Fetch Requests
  const { data: requestsData, isLoading } = useQuery({
    queryKey: ['service-requests', page, statusFilter],
    queryFn: async () => {
      const res = await serviceRequestApi.searchRequests({
        page,
        size: 10,
        status: statusFilter,
      });
      return res.data;
    },
  });

  // 3. Create Mutation
  const createMutation = useMutation({
    mutationFn: serviceRequestApi.createRequest,
    onSuccess: (res) => {
      toast.success(`Request ${res.data.requestNumber} submitted successfully`);
      queryClient.invalidateQueries({ queryKey: ['service-requests'] });
      setIsCreateOpen(false);
      setPurpose('');
      setAdditionalDetails('');
      setSelectedTypeId(undefined);
      navigate(`/requests/${res.data.id}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit service request');
    },
  });

  const requests = requestsData?.content || [];
  const totalElements = requestsData?.totalElements || 0;
  const totalPages = requestsData?.totalPages || 0;

  const handleOpenForType = (typeId: number) => {
    setSelectedTypeId(typeId);
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTypeId || !purpose.trim()) {
      toast.error('Please select a service type and state the purpose');
      return;
    }

    createMutation.mutate({
      serviceTypeId: selectedTypeId,
      purpose,
      additionalDetails: additionalDetails.trim() || undefined,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Student Service Requests
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Apply for bonafide certificates, ID cards, leave approvals, and official documents
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedTypeId(undefined);
            setIsCreateOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          New Request
        </Button>
      </div>

      {/* Service Types Quick Catalog Cards */}
      <div>
        <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-3">
          Available Campus Services
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {serviceTypes.map((type) => (
            <div
              key={type.id}
              onClick={() => handleOpenForType(type.id)}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-brand-500/50 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  ~{type.estimatedDays} days
                </span>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mt-3 group-hover:text-brand-600 transition-colors">
                {type.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {type.description}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-brand-600 dark:text-brand-400 font-medium">
                <span>Apply now</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Requests History Table */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Request Registry & Status
          </h2>
          <div className="w-48">
            <Select
              placeholder="All Statuses"
              value={statusFilter || ''}
              onChange={(e) => {
                setStatusFilter((e.target.value as ServiceRequestStatus) || undefined);
                setPage(0);
              }}
              options={[
                { label: 'Submitted', value: 'SUBMITTED' },
                { label: 'Under Review', value: 'UNDER_REVIEW' },
                { label: 'Approved', value: 'APPROVED' },
                { label: 'In Progress', value: 'IN_PROGRESS' },
                { label: 'Assigned', value: 'ASSIGNED' },
                { label: 'Completed', value: 'COMPLETED' },
                { label: 'Rejected', value: 'REJECTED' },
              ]}
            />
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : requests.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No service requests found"
            description="You have not submitted any service requests yet."
            actionLabel="Create Service Request"
            onAction={() => setIsCreateOpen(true)}
            actionIcon={<Plus className="w-4 h-4" />}
          />
        ) : (
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Service Name</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((r) => (
                  <TableRow
                    key={r.id}
                    onClick={() => navigate(`/requests/${r.id}`)}
                    className="cursor-pointer"
                  >
                    <TableCell className="font-mono font-semibold text-brand-600 dark:text-brand-400">
                      {r.requestNumber}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                      {r.serviceTypeName}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                      {r.studentName}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {r.departmentName}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDate(r.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <Pagination
              page={page}
              totalPages={totalPages}
              totalElements={totalElements}
              size={10}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {/* Create Request Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Submit Service Request"
        maxWidth="md"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Select
            label="Service Type"
            placeholder="Select a service"
            value={selectedTypeId || ''}
            onChange={(e) => setSelectedTypeId(Number(e.target.value))}
            options={serviceTypes.map((t) => ({
              label: `${t.name} (Estimated ${t.estimatedDays} days)`,
              value: t.id,
            }))}
            required
          />

          <Input
            label="Purpose of Request"
            placeholder="e.g. Applying for passport verification / Bank education loan"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            required
          />

          <Textarea
            label="Additional Details (Optional)"
            placeholder="Provide any additional identifiers, addresses, or instructions..."
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
            rows={3}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
