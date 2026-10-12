import { Outlet, Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';

export function PublicLayout() {
  const { isAuthenticated, user } = useAuthStore();

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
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

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Navigation Header */}
      <header className="h-20 border-b border-slate-100 dark:border-slate-800/80 sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-30 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-700 to-brand-500 text-white flex items-center justify-center font-bold text-xl shadow-md">
              U
            </div>
            <span className="font-bold text-xl tracking-tight flex items-center gap-1.5">
              UniNexa <Sparkles className="w-4 h-4 text-tangerine-500" />
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              How It Works
            </a>
            <a href="#security" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Trust & Security
            </a>
            <Link to="/verify-certificate/DEMO" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Verify Certificate
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to={getDashboardLink()}>
                <Button rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Student Register
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/50 py-12 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-brand-600 text-white font-bold flex items-center justify-center text-xs">
              U
            </div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">UniNexa</span>
            <span>— One Campus. Infinite Possibilities. &copy; 2026. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link to="/verify-certificate/DEMO" className="hover:underline">
              Certificate Verification
            </Link>
            <Link to="/login" className="hover:underline">
              Portal Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
