import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Plus, Sparkles } from 'lucide-react';
import { complaintApi } from '@/api/complaintApi';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { ComplaintPriority } from '@/types/complaint';
import toast from 'react-hot-toast';

export interface CreateComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateComplaintModal({ isOpen, onClose }: CreateComplaintModalProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [priority, setPriority] = useState<ComplaintPriority>('MEDIUM');

  // Fetch categories from backend
  const { data: categories = [] } = useQuery({
    queryKey: ['complaint-categories'],
    queryFn: async () => {
      const res = await complaintApi.getCategories();
      return res.data || [];
    },
    enabled: isOpen,
  });

  const createMutation = useMutation({
    mutationFn: complaintApi.createComplaint,
    onSuccess: (res) => {
      const created = res.data;
      toast.success(`Complaint ${created.complaintNumber} filed successfully`);
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      onClose();
      resetForm();
      navigate(`/complaints/${created.id}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to file complaint');
    },
  });

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setLocation('');
    setCategoryId(undefined);
    setPriority('MEDIUM');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    createMutation.mutate({
      title,
      description,
      location,
      categoryId: categoryId ? Number(categoryId) : undefined,
      priority,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Raise a Campus Complaint" maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Complaint Summary"
          placeholder="e.g. WiFi connectivity issue in Block 3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category"
            placeholder="Select a category (optional)"
            value={categoryId || ''}
            onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
            options={categories.map((cat) => ({
              label: `${cat.name} (${cat.slaHours || 24}h SLA)`,
              value: cat.id,
            }))}
            helperText="Auto-assigned to the appropriate department"
          />

          <Select
            label="Priority Level"
            value={priority}
            onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
            options={[
              { label: 'Low — Routine issue', value: 'LOW' },
              { label: 'Medium — Normal attention', value: 'MEDIUM' },
              { label: 'High — Immediate concern', value: 'HIGH' },
              { label: 'Urgent — Safety / Critical outage', value: 'URGENT' },
            ]}
          />
        </div>

        <Input
          label="Exact Location"
          placeholder="e.g. Boys Hostel 2, Room 304 / Main Library 1st Floor"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />

        <Textarea
          label="Detailed Description"
          placeholder="Please describe the issue thoroughly with symptoms, equipment numbers, or observations..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          required
        />

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>SLA tracking will activate immediately upon filing</span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" type="button" onClick={onClose} disabled={createMutation.isPending}>
              Cancel
            </Button>
            <Button
              type="submit"
              isLoading={createMutation.isPending}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Submit Complaint
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
