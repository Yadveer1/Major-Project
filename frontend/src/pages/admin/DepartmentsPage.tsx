import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Layers,
  Plus,
  Search,
  Building,
  Users,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { departmentApi } from '@/api/departmentApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { DepartmentResponse } from '@/types/department';
import toast from 'react-hot-toast';

export function DepartmentsPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Create form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  const { data: deptsData, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await departmentApi.getDepartments(undefined, 0, 50);
      return res.data.content;
    },
  });

  const departments: DepartmentResponse[] = deptsData || [];

  const createMutation = useMutation({
    mutationFn: departmentApi.createDepartment,
    onSuccess: () => {
      toast.success('Department created successfully');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setIsCreateOpen(false);
      setName('');
      setCode('');
      setDescription('');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create department');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'ACTIVE' | 'INACTIVE' }) =>
      departmentApi.updateDepartmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Department status updated');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update department status');
    },
  });

  const filteredDepts = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) {
      toast.error('Name and code are required');
      return;
    }
    createMutation.mutate({ name, code, description });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-6 h-6 text-brand-600" />
            University Academic & Operational Departments
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure campus departments, facilities ownership, and departmental workflows
          </p>
        </div>
        <Button
          onClick={() => setIsCreateOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Department
        </Button>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Input
          placeholder="Search departments by name or acronym..."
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
      ) : filteredDepts.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No departments found"
          description="Create your first academic or operational department."
          actionLabel="Add Department"
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepts.map((dept) => (
            <div
              key={dept.id}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <span className="text-xs font-mono font-bold text-brand-600 dark:text-brand-400">
                    {dept.code}
                  </span>
                  <Badge variant={dept.status === 'ACTIVE' ? 'success' : 'slate'} dot>
                    {dept.status}
                  </Badge>
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100">
                  {dept.name}
                </h3>
                {dept.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {dept.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Head: <span className="font-semibold text-slate-800 dark:text-slate-200">{dept.hodName || 'Not Assigned'}</span>
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    toggleStatusMutation.mutate({
                      id: dept.id,
                      status: dept.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                    })
                  }
                >
                  Toggle Status
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Campus Department"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <Input
            label="Department Name"
            placeholder="e.g. Department of Mechanical Engineering"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Department Code / Acronym"
            placeholder="e.g. MECH"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />

          <Textarea
            label="Description"
            placeholder="Academic programs, laboratories, and responsibilities..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create Department
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
