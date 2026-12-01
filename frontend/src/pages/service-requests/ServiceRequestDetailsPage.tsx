import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  FileText,
  Clock,
  User,
  Building,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { serviceRequestApi } from '@/api/serviceRequestApi';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { ServiceRequestStatus } from '@/types/serviceRequest';
import toast from 'react-hot-toast';

export function ServiceRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [isUpdateStatusModalOpen, setIsUpdateStatusModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ServiceRequestStatus>('IN_PROGRESS');
  const [statusRemarks, setStatusRemarks] = useState('');

  const { data: request, isLoading, isError } = useQuery({
    queryKey: ['service-request', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await serviceRequestApi.getRequestById(id);
      return res.data;
    },
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error('No ID');
      return serviceRequestApi.updateStatus(id, {
        status: selectedStatus,
        remarks: statusRemarks,
      });
    },
    onSuccess: () => {
      setIsUpdateStatusModalOpen(false);
      setStatusRemarks('');
      queryClient.invalidateQueries({ queryKey: ['service-request', id] });
      toast.success('Service request status updated');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update status');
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

  if (isError || !request) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          Request Not Found
        </h2>
        <Link to="/requests" className="inline-block mt-4">
          <Button variant="outline" leftIcon={<ArrowLeft className="w-4 h-4" />}>
            Back to Requests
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/requests"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
                {request.requestNumber}
              </span>
              <StatusBadge status={request.status} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {request.serviceTypeName}
            </h1>
          </div>
        </div>

        {isStaffOrAdmin && request.status !== 'COMPLETED' && request.status !== 'CLOSED' && request.status !== 'REJECTED' && (
          <div className="flex items-center gap-2">
            {request.status === 'IN_PROGRESS' && <Button
              size="sm"
              onClick={() => {
                setSelectedStatus('COMPLETED');
                setIsUpdateStatusModalOpen(true);
              }}
              variant="success"
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
            >
              Fulfill Request
            </Button>}
            {request.status !== 'IN_PROGRESS' && <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedStatus(request.status === 'SUBMITTED' || request.status === 'UNDER_REVIEW' ? 'APPROVED' : 'IN_PROGRESS');
                setIsUpdateStatusModalOpen(true);
              }}
            >
              {request.status === 'SUBMITTED' || request.status === 'UNDER_REVIEW' ? 'Approve Request' : 'Start Work'}
            </Button>}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
                  Purpose / Justification
                </span>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                  {request.purpose}
                </p>
              </div>

              {request.additionalDetails && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
                    Additional Details
                  </span>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {request.additionalDetails}
                  </p>
                </div>
              )}

              {request.remarks && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Staff Processing Remarks:
                  </span>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{request.remarks}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Lifecycle & Approval Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                <div className="relative">
                  <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-brand-600 ring-4 ring-white dark:ring-slate-900" />
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Request Submitted
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {request.studentName} • {formatDateTime(request.createdAt)}
                  </p>
                </div>

                {request.status !== 'SUBMITTED' && (
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Processing / Triage
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Assigned to {request.assignedStaffName || request.departmentName}
                    </p>
                  </div>
                )}

                {request.status === 'COMPLETED' && (
                  <div className="relative">
                    <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Fulfilled & Issued
                    </p>
                    <p className="text-[11px] text-slate-400">Completed by authorized authority</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Applicant & Routing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs">
              <div>
                <span className="text-slate-400">Applicant Name</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {request.studentName}
                </p>
                <p className="text-slate-400 text-[11px]">{request.studentEmail}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Responsible Department</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {request.departmentName}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-slate-400">Target Fulfillment Deadline</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {request.slaDeadline ? formatDateTime(request.slaDeadline) : 'Standard Processing'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isUpdateStatusModalOpen}
        onClose={() => setIsUpdateStatusModalOpen(false)}
        title="Update Request Status"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateStatusMutation.mutate();
          }}
          className="space-y-4"
        >
          <Textarea
            label="Processing Remarks / Verification Notes"
            placeholder="e.g. Document generated and available at administrative window..."
            value={statusRemarks}
            onChange={(e) => setStatusRemarks(e.target.value)}
            rows={3}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsUpdateStatusModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={updateStatusMutation.isPending}>
              Update Status
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
