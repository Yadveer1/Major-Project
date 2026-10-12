import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid campus email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setFormError(null);
    clearError();
    try {
      await login(data);
      const user = useAuthStore.getState().user;
      const destination = location.state?.from?.pathname || getRoleHome(user?.role);
      navigate(destination, { replace: true });
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Invalid credentials');
    }
  };

  const getRoleHome = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return '/admin/dashboard';
      case 'HOD':
        return '/hod/dashboard';
      case 'STAFF':
        return '/staff/dashboard';
      case 'CLUB_COORDINATOR':
        return '/club/dashboard';
      case 'STUDENT':
      default:
        return '/student/dashboard';
    }
  };

  const handleDemoFill = (email: string) => {
    setValue('email', email);
    setValue('password', 'Password@123');
    setFormError(null);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Sign in to your account
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Access your personalized student or staff dashboard
        </p>
      </div>

      {(formError || error) && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{formError || error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Institutional Email"
          type="email"
          placeholder="e.g. student1@campusos.internal"
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.email?.message}
          {...register('email')}
        />

        <div>
          <Input
            label="Password"
            isPassword
            placeholder="••••••••••••"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register('password')}
          />
          <div className="flex justify-end mt-1.5">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full mt-2"
          size="lg"
          isLoading={isLoading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Sign In
        </Button>
      </form>

      {/* Demo Credentials Helper */}
      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
          Quick Demo Accounts:
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleDemoFill('student1@campusos.internal')}
            className="p-2 rounded-lg text-left bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <p className="font-semibold text-slate-800 dark:text-slate-200">Student</p>
            <p className="text-[10px] text-slate-400 truncate">student1@campusos.internal</p>
          </button>

          <button
            type="button"
            onClick={() => handleDemoFill('admin@campusos.internal')}
            className="p-2 rounded-lg text-left bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <p className="font-semibold text-slate-800 dark:text-slate-200">Admin</p>
            <p className="text-[10px] text-slate-400 truncate">admin@campusos.internal</p>
          </button>

          <button
            type="button"
            onClick={() => handleDemoFill('staff.it@campusos.internal')}
            className="p-2 rounded-lg text-left bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <p className="font-semibold text-slate-800 dark:text-slate-200">Staff</p>
            <p className="text-[10px] text-slate-400 truncate">staff.it@campusos.internal</p>
          </button>

          <button
            type="button"
            onClick={() => handleDemoFill('hod.cse@campusos.internal')}
            className="p-2 rounded-lg text-left bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <p className="font-semibold text-slate-800 dark:text-slate-200">HOD (CSE)</p>
            <p className="text-[10px] text-slate-400 truncate">hod.cse@campusos.internal</p>
          </button>
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-slate-500">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-semibold text-brand-600 dark:text-brand-400 hover:underline"
        >
          Create student account
        </Link>
      </div>
    </div>
  );
}
