import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { User, Mail, Phone, Lock, Shield, Award, KeyRound, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { userApi } from '@/api/userApi';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { RoleBadge } from '@/components/ui/Badge';
import { getInitials } from '@/utils/formatters';
import toast from 'react-hot-toast';

export function ProfilePage() {
  const { user, logout } = useAuthStore();

  // Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const changePasswordMutation = useMutation({
    mutationFn: () => {
      if (!user) throw new Error('Not logged in');
      return userApi.changePassword(user.id, { oldPassword, newPassword });
    },
    onSuccess: async () => {
      toast.success('Password changed. Please sign in again.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await logout();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to change password');
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast.error('Please enter old and new password');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    changePasswordMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          User Profile & Security
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review your institutional credentials and update security settings
        </p>
      </div>

      {/* Profile Overview Card */}
      <Card>
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-brand-700 to-brand-500 text-white font-bold text-2xl flex items-center justify-center shadow-lg shadow-brand-500/20 ring-4 ring-white dark:ring-slate-900 shrink-0">
              {getInitials(user?.name)}
            </div>

            <div className="space-y-2 text-center sm:text-left flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {user?.name}
                </h2>
                {user?.role && <RoleBadge role={user.role} />}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{user?.email}</span>
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                {user?.departmentName && (
                  <div>
                    <span className="text-slate-400">Department</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                      {user.departmentName}
                    </p>
                  </div>
                )}
                {user?.rollNumber && (
                  <div>
                    <span className="text-slate-400">Roll Number</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 font-mono mt-0.5">
                      {user.rollNumber}
                    </p>
                  </div>
                )}
                {user?.batch && (
                  <div>
                    <span className="text-slate-400">Academic Batch</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                      {user.batch} (Sem {user.semester || 1})
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-brand-600" />
            <span>Change Portal Password</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
            <Input
              label="Current Password"
              isPassword
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="••••••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />

            <Input
              label="New Password"
              isPassword
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />

            <Input
              label="Confirm New Password"
              isPassword
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
              required
            />

            <Button
              type="submit"
              isLoading={changePasswordMutation.isPending}
            >
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
