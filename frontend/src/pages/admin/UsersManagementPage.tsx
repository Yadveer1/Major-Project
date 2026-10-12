import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Search,
  Shield,
  UserCheck,
  UserX,
  AlertTriangle,
  Mail,
  Building,
} from 'lucide-react';
import { userApi } from '@/api/userApi';
import { departmentApi } from '@/api/departmentApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { RoleBadge } from '@/components/ui/Badge';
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
import { UserSummary, RoleType, UserStatus } from '@/types/auth';
import toast from 'react-hot-toast';

export function UsersManagementPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleType | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<UserStatus | undefined>(undefined);

  // Modals
  const [selectedUserForRole, setSelectedUserForRole] = useState<UserSummary | null>(null);
  const [newRole, setNewRole] = useState<RoleType>('STUDENT');
  const [newDepartmentId, setNewDepartmentId] = useState<number | undefined>(undefined);

  const [selectedUserForStatus, setSelectedUserForStatus] = useState<UserSummary | null>(null);
  const [newStatus, setNewStatus] = useState<UserStatus>('ACTIVE');

  // Fetch departments for dropdown
  const { data: departments = [] } = useQuery({
    queryKey: ['active-departments'],
    queryFn: async () => {
      const res = await departmentApi.getActiveDepartments();
      return res.data || [];
    },
  });

  // Fetch users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ['users', page, size, query, roleFilter, statusFilter],
    queryFn: async () => {
      const res = await userApi.searchUsers({
        page,
        size,
        query: query.trim() || undefined,
        role: roleFilter,
        status: statusFilter,
      });
      return res.data;
    },
  });

  const users: UserSummary[] = usersData?.content || [];
  const totalElements = usersData?.totalElements || 0;
  const totalPages = usersData?.totalPages || 0;

  // Mutations
  const updateRoleMutation = useMutation({
    mutationFn: () => {
      if (!selectedUserForRole) throw new Error('No user selected');
      return userApi.updateUserRole(selectedUserForRole.id, newRole, newDepartmentId);
    },
    onSuccess: () => {
      toast.success('User role and department successfully updated');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setSelectedUserForRole(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update role');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: () => {
      if (!selectedUserForStatus) throw new Error('No user selected');
      return userApi.updateUserStatus(selectedUserForStatus.id, newStatus);
    },
    onSuccess: () => {
      toast.success('User account status updated');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setSelectedUserForStatus(null);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update account status');
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Users className="w-6 h-6 text-brand-600" />
          User Directory & Access Control (RBAC)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Institutional registry of students, faculty, staff, coordinators, and administrators
        </p>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Input
          placeholder="Search by name or email..."
          leftIcon={<Search className="w-4 h-4" />}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />

        <Select
          placeholder="All Roles"
          value={roleFilter || ''}
          onChange={(e) => {
            setRoleFilter((e.target.value as RoleType) || undefined);
            setPage(0);
          }}
          options={[
            { label: 'Student', value: 'STUDENT' },
            { label: 'Faculty', value: 'FACULTY' },
            { label: 'Staff Technician', value: 'STAFF' },
            { label: 'Club Coordinator', value: 'CLUB_COORDINATOR' },
            { label: 'HOD', value: 'HOD' },
            { label: 'Admin', value: 'ADMIN' },
            { label: 'Super Admin', value: 'SUPER_ADMIN' },
          ]}
        />

        <Select
          placeholder="All Statuses"
          value={statusFilter || ''}
          onChange={(e) => {
            setStatusFilter((e.target.value as UserStatus) || undefined);
            setPage(0);
          }}
          options={[
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Inactive', value: 'INACTIVE' },
            { label: 'Suspended', value: 'SUSPENDED' },
          ]}
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try modifying search or filter criteria."
        />
      ) : (
        <div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User / Identity</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Account Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                        {u.name}
                      </p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                      {u.rollNumber && (
                        <span className="text-[10px] text-slate-500 font-mono">
                          Roll: {u.rollNumber}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={u.role} />
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                    {u.departmentName || '—'}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        u.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : u.status === 'SUSPENDED'
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {u.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUserForRole(u);
                          setNewRole(u.role);
                          setNewDepartmentId(u.departmentId);
                        }}
                      >
                        Change Role
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedUserForStatus(u);
                          setNewStatus(u.status);
                        }}
                      >
                        Status
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            size={size}
            onPageChange={setPage}
            onSizeChange={(s) => {
              setSize(s);
              setPage(0);
            }}
          />
        </div>
      )}

      {/* Role Assignment Modal */}
      <Modal
        isOpen={!!selectedUserForRole}
        onClose={() => setSelectedUserForRole(null)}
        title={`Change Role for ${selectedUserForRole?.name}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateRoleMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label="System Role"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as RoleType)}
            options={[
              { label: 'Student', value: 'STUDENT' },
              { label: 'Faculty', value: 'FACULTY' },
              { label: 'Staff Technician', value: 'STAFF' },
              { label: 'Club Coordinator', value: 'CLUB_COORDINATOR' },
              { label: 'HOD', value: 'HOD' },
              { label: 'Admin', value: 'ADMIN' },
              { label: 'Super Admin', value: 'SUPER_ADMIN' },
            ]}
          />

          <Select
            label="Assigned Department"
            placeholder="No specific department"
            value={newDepartmentId || ''}
            onChange={(e) =>
              setNewDepartmentId(e.target.value ? Number(e.target.value) : undefined)
            }
            options={departments.map((d) => ({
              label: d.name,
              value: d.id,
            }))}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setSelectedUserForRole(null)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={updateRoleMutation.isPending}>
              Save Role Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Status Modal */}
      <Modal
        isOpen={!!selectedUserForStatus}
        onClose={() => setSelectedUserForStatus(null)}
        title={`Update Account Status: ${selectedUserForStatus?.name}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateStatusMutation.mutate();
          }}
          className="space-y-4"
        >
          <Select
            label="Account Status"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as UserStatus)}
            options={[
              { label: 'Active — Full access permitted', value: 'ACTIVE' },
              { label: 'Inactive — Account disabled', value: 'INACTIVE' },
              { label: 'Suspended — Access blocked pending review', value: 'SUSPENDED' },
            ]}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setSelectedUserForStatus(null)}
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
