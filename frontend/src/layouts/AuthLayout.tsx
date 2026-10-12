import { Outlet, Link } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-ivory-100 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-700 to-brand-500 text-white flex items-center justify-center font-bold text-2xl shadow-lg shadow-brand-500/20">
            U
          </div>
          <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
            UniNexa <Sparkles className="w-4 h-4 text-tangerine-500" />
          </span>
        </Link>
        <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          One Campus. Infinite Possibilities.
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Unified Smart Campus Operations Platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 shadow-xl shadow-ivory-300/30 dark:shadow-none border border-ivory-300/80 dark:border-slate-800 rounded-3xl">
          <Outlet />
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Institutional SSO & Role-Based Access Protected</span>
        </div>
      </div>
    </div>
  );
}
