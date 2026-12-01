import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  HelpCircle,
  Plus,
  Search,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  FileText,
} from 'lucide-react';
import { lostFoundApi } from '@/api/lostFoundApi';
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
import {
  LostFoundItemResponse,
  ItemType,
  LostFoundStatus,
  ClaimResponse,
} from '@/types/lostFound';
import toast from 'react-hot-toast';

export function LostFoundPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [typeFilter, setTypeFilter] = useState<ItemType | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [claimItem, setClaimItem] = useState<LostFoundItemResponse | null>(null);
  const [proofDescription, setProofDescription] = useState('');

  // Staff review claims modal
  const [inspectClaimsItem, setInspectClaimsItem] = useState<LostFoundItemResponse | null>(null);

  // Report Form State
  const [reportType, setReportType] = useState<ItemType>('LOST');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ELECTRONICS');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [itemDate, setItemDate] = useState(new Date().toISOString().split('T')[0]);

  const isStaffOrAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'STAFF';

  const { data: itemsData, isLoading } = useQuery({
    queryKey: ['lost-found', typeFilter, searchTerm],
    queryFn: async () => {
      const res = await lostFoundApi.searchItems(
        typeFilter,
        undefined,
        undefined,
        searchTerm.trim() || undefined,
        0,
        50
      );
      return res.data.content;
    },
  });

  const items: LostFoundItemResponse[] = itemsData || [];

  // Claims query for selected item
  const { data: itemClaims = [] } = useQuery({
    queryKey: ['item-claims', inspectClaimsItem?.id],
    queryFn: async () => {
      if (!inspectClaimsItem) return [];
      const res = await lostFoundApi.getItemClaims(inspectClaimsItem.id);
      return res.data || [];
    },
    enabled: !!inspectClaimsItem,
  });

  // Report Mutation
  const reportMutation = useMutation({
    mutationFn: lostFoundApi.reportItem,
    onSuccess: () => {
      toast.success('Item reported to campus security registry');
      queryClient.invalidateQueries({ queryKey: ['lost-found'] });
      setIsReportModalOpen(false);
      setTitle('');
      setDescription('');
      setLocation('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to report item');
    },
  });

  // Claim Mutation
  const claimMutation = useMutation({
    mutationFn: () => {
      if (!claimItem) throw new Error('No item selected');
      return lostFoundApi.submitClaim(claimItem.id, { proofDescription });
    },
    onSuccess: () => {
      toast.success('Claim submitted and placed under administrative verification');
      queryClient.invalidateQueries({ queryKey: ['lost-found'] });
      setClaimItem(null);
      setProofDescription('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to submit claim');
    },
  });

  // Decision Mutation (Staff)
  const decideClaimMutation = useMutation({
    mutationFn: ({ claimId, approved }: { claimId: number; approved: boolean }) =>
      lostFoundApi.decideClaim(claimId, { approved }),
    onSuccess: () => {
      toast.success('Claim decision recorded. Item status updated.');
      queryClient.invalidateQueries({ queryKey: ['lost-found'] });
      queryClient.invalidateQueries({ queryKey: ['item-claims', inspectClaimsItem?.id] });
      setInspectClaimsItem(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to record decision');
    },
  });

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) {
      toast.error('Please complete all required fields');
      return;
    }
    reportMutation.mutate({
      type: reportType,
      title,
      category,
      description,
      location,
      itemDate,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Campus Lost & Found Registry
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Report misplaced property, submit verified ownership claims, and log recoveries
          </p>
        </div>
        <Button
          onClick={() => setIsReportModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Report Lost / Found Item
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search items by description, location, or keywords..."
            leftIcon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          placeholder="All Item Types"
          value={typeFilter || ''}
          onChange={(e) => setTypeFilter((e.target.value as ItemType) || undefined)}
          options={[
            { label: 'Lost Items', value: 'LOST' },
            { label: 'Found Items', value: 'FOUND' },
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
      ) : items.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No items found"
          description="There are currently no matching lost or found reports in the registry."
          actionLabel="Report an Item"
          onAction={() => setIsReportModalOpen(true)}
          actionIcon={<Plus className="w-4 h-4" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant={item.type === 'LOST' ? 'danger' : 'success'} dot>
                    {item.type} ITEM
                  </Badge>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {item.status.replace('_', ' ')}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-3">
                    {item.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                    <span>Reported on {formatDate(item.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                {item.type === 'FOUND' && item.status !== 'RETURNED' && item.status !== 'CLOSED' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setClaimItem(item)}
                  >
                    Claim Ownership
                  </Button>
                )}

                {isStaffOrAdmin && item.type === 'FOUND' && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setInspectClaimsItem(item)}
                  >
                    Review Claims
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Report Modal */}
      <Modal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        title="Report Property"
        maxWidth="md"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value as ItemType)}
            options={[
              { label: 'I Lost an Item', value: 'LOST' },
              { label: 'I Found an Item', value: 'FOUND' },
            ]}
          />

          <Input
            label="Item Title"
            placeholder="e.g. Black Dell Laptop Bag / Apple AirPods Pro"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Input
            label="Location"
            placeholder="e.g. Library 2nd Floor Reading Hall / Cafeteria"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />

          <Textarea
            label="Description & Distinguishing Features"
            placeholder="Color, brand, serial identifiers, stickers, contents..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            required
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsReportModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={reportMutation.isPending}>
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>

      {/* Claim Modal */}
      <Modal
        isOpen={!!claimItem}
        onClose={() => setClaimItem(null)}
        title={`Claim Item: ${claimItem?.title || ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            claimMutation.mutate();
          }}
          className="space-y-4"
        >
          <p className="text-xs text-slate-500">
            To prevent wrongful claims, please describe specific contents, passwords, purchase invoices, or unique identifiers that prove your ownership.
          </p>
          <Textarea
            label="Proof of Ownership Description"
            placeholder="e.g. Inside the small zipper is an ID card ending in 045, and blue earphones..."
            value={proofDescription}
            onChange={(e) => setProofDescription(e.target.value)}
            rows={4}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setClaimItem(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={claimMutation.isPending}>
              Submit Claim for Verification
            </Button>
          </div>
        </form>
      </Modal>

      {/* Inspect Claims Modal (Staff) */}
      {inspectClaimsItem && (
        <Modal
          isOpen={!!inspectClaimsItem}
          onClose={() => setInspectClaimsItem(null)}
          title={`Review Claims for: ${inspectClaimsItem.title}`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            {itemClaims.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No ownership claims filed against this item yet.
              </p>
            ) : (
              itemClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        Claimant: {claim.claimantName} ({claim.claimantEmail})
                      </p>
                      <p className="text-slate-400 text-[10px]">
                        Filed on {formatDate(claim.createdAt)}
                      </p>
                    </div>
                    <Badge variant={claim.status === 'APPROVED' ? 'success' : 'warning'}>
                      {claim.status}
                    </Badge>
                  </div>

                  <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg">
                    {claim.proofDescription}
                  </p>

                  {claim.status === 'PENDING' && (
                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() =>
                          decideClaimMutation.mutate({ claimId: claim.id, approved: true })
                        }
                      >
                        Approve & Verify Handover
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() =>
                          decideClaimMutation.mutate({ claimId: claim.id, approved: false })
                        }
                      >
                        Reject Claim
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
